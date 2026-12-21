# Blog Media Upload Architecture Spec

## 1. Overview & Context

When creating a blog in `dino-blogs`, the client submits multi-level `sections` and `contents` (such as `plain`, `media`, `grid`, and `table` blocks) that can reference multiple images and videos.

The goal is to decouple database persistence from slow media uploads (especially videos) and provide a reliable per-file upload progress tracker in the UI.

---

## 2. Risks in the Original Approach

The initial idea (send one large JSON payload with embedded media -> insert sections and contents -> emit an in-memory event to upload media keyed by `content_id + <content_type> + index` -> update records + track progress in UI) has five key failure modes:

1. **Large JSON with embedded media (Base64) risks OOM and timeouts**
   - Base64 encoding inflates payloads by ~33% and forces NestJS/Express to buffer and parse all images and videos in memory at once.
   - If the network drops partway through the single request, the entire submission fails and must restart.
2. **In-memory events (`EventEmitter`) are not durable**
   - A server restart or deployment while background uploads are in flight drops pending jobs and leaves `contents` rows permanently incomplete.
3. **JSON update race conditions on `grid` contents**
   - Parallel upload workers performing `SELECT contents.data -> set url at index -> UPDATE contents.data` on the same row will overwrite each other (lost updates).
4. **Brittle composite key (`content_id + <content_type> + index`)**
   - Array indices shift when items are reordered or deleted. Using a backend-generated UUID (`asset_id`) avoids key parsing and index drift.
5. **Incomplete blog visibility**
   - If `blogs.status` is `published` before uploads finish, readers see broken images/videos.

---

## 3. Recommended Approach (Option 1): Upload-First via Signed Direct Upload -> Save Lightweight JSON

Flip the order so media files go directly from the browser to Cloudinary before the blog JSON is saved:

```text
1. User selects files / clicks "Publish"
       │
2. Frontend calls POST /media/sign (batch)
   └─► NestJS validates JWT & permissions, returns signed Cloudinary params + generated assetId per file
       │
3. Frontend uploads files DIRECTLY to Cloudinary (concurrency cap: e.g. 3 parallel uploads)
   • Real byte-level per-file progress via XHR/Axios onUploadProgress (0–100%)
   • Per-file retry on transient network errors
   • Zero media bytes pass through NestJS RAM or bandwidth
       │
4. Frontend calls POST /blogs with lightweight JSON
   • Contains sections, contents, and uploaded asset metadata / public_id references
       │
5. NestJS inserts blogs + sections + contents + assets in a single DB transaction
```

### Why Option 1 Fits `dino-blogs`

- **Exact UI tracker with minimal backend complexity:** Browser `onUploadProgress` reports real per-file upload percentages without WebSockets, SSE, or Redis.
- **Safe for large videos:** Large video files never hit NestJS memory or reverse-proxy body size limits.
- **Atomic publish:** The blog is saved only once all referenced assets are uploaded, preventing broken media states.
- **Immediate background uploads (optional UX enhancement):** Uploads can start as soon as the user drops a file in the editor, making the final "Publish" click nearly instantaneous.

### Cloudinary Folder & Naming Convention

Namespace by application, environment, domain, and entity ID:

```text
dino-blogs/
└── <env>/                          # dev | staging | prod
    ├── users/<userId>/avatar       # fixed public_id + overwrite: true
    ├── blogs/<blogId>/cover        # fixed public_id + overwrite: true
    ├── blogs/<blogId>/media/<uuid> # content block media (images/videos)
    └── tmp/<userId>/<uuid>         # optional staging folder for unsaved drafts
```

- Never use client-supplied filenames as `public_id`; generate UUIDs server-side.

### Orphan Cleanup Strategy (Abandoned Drafts)

1. Tag signed direct uploads with `temp` (e.g., `tags: ['temp']`).
2. When `POST /blogs` persists the `assets` rows in the transaction, remove the `temp` tag via Cloudinary Admin/Uploader API (or move/tag with `blog:<blogId>`).
3. Run a scheduled cleanup job (daily cron) to delete Cloudinary assets still tagged `temp` that are older than 24 hours.

> [!NOTE]
> Signed uploads are written to `tmp/<userId>/` because the `blogId` does not exist yet at upload time. Assets can stay there once the `temp` tag is removed (the DB `assets` row is the source of truth). If you want them under `blogs/<blogId>/media/`, call `cloudinary.uploader.rename()` after the transaction commits, and update `assets.public_id` / `assets.url` to match.

---

## 3.1 Option 1 Implementation Guide

### Step 1: Add Signing & Tag Confirmation to `CloudinaryService`

In `backend/src/cloudinary/cloudinary.service.ts`, add two methods:

1. `createSignedUpload()` signs upload parameters with `cloudinary.utils.api_sign_request`. The API secret never leaves the server.
2. `markAssetsPermanent()` removes the `temp` tag after the blog transaction succeeds.

```ts
// cloudinary.types.ts
export type CloudinaryResourceType = 'image' | 'video';

export interface SignedUploadParams {\
  clientId: string;
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  tags: string; // comma-separated for Cloudinary form data
  resourceType: CloudinaryResourceType;
}
```

```ts
// CloudinaryService (read apiKey, apiSecret, cloudName from ConfigService in the constructor)
createSignedUpload(
  userId: string,
  clientId: string,
  resourceType: CloudinaryResourceType,
): SignedUploadParams {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `${CLOUDINARY_ROOT_FOLDER}/${this.env}/tmp/${userId}`;
  const publicId = uuidv7();
  const tags = `temp,user:${userId}`;

  // Only sign params Cloudinary includes in the signature.
  // Never include `file`, `api_key`, `cloud_name`, or `resource_type` here.
  const paramsToSign = {
    folder,
    public_id: publicId,
    tags,
    timestamp,
  };

  const signature = this.cloudinary.utils.api_sign_request(paramsToSign, this.apiSecret);

  return {
    clientId,
    uploadUrl: `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`,
    cloudName: this.cloudName,
    apiKey: this.apiKey,
    timestamp,
    signature,
    folder,
    publicId,
    tags,
    resourceType,
  };
}

async markAssetsPermanent(
  publicIds: string[],
  resourceType: CloudinaryResourceType,
): Promise<void> {
  if (publicIds.length === 0) return;
  try {
    await this.cloudinary.uploader.remove_tag('temp', publicIds, {
      resource_type: resourceType,
    });
  } catch (err) {
    this.logger.warn(`Failed to remove temp tag for ${publicIds.length} assets`, err);
  }
}
```

> [!IMPORTANT]
> The frontend `FormData` must send every signed field (`folder`, `public_id`, `tags`, `timestamp`) with exactly the same values. Otherwise Cloudinary returns `401 Invalid Signature`.

### Step 2: Expose a Batch Signing Endpoint (`POST /media/sign`)

Create `backend/src/feature/media/media.controller.ts`, protected by `JwtAuthGuard`:

```ts
// Request body:
// { "files": [{ "clientId": "file-1", "resourceType": "image" }, { "clientId": "file-2", "resourceType": "video" }] }

@Post('sign')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
signBatch(
  @CurrentUser('sub') userId: string,
  @Body() dto: SignMediaBatchDto, // validate max array length (e.g. 20) and enum 'image' | 'video'
) {
  return {
    uploads: dto.files.map((f) =>
      this.cloudinaryService.createSignedUpload(userId, f.clientId, f.resourceType),
    ),
  };
}
```

### Step 3: Frontend Direct Upload + Per-File Progress Tracker

The frontend uses React 19 + Vite and has no `axios` dependency, so use native `XMLHttpRequest`. It exposes upload progress through `xhr.upload.onprogress`; `fetch` doesn't report upload progress.

```ts
// frontend/src/utils/cloudinaryUpload.ts
export interface UploadedAssetMeta {
  public_id: string;
  url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  type: 'image' | 'video';
}

export function uploadToCloudinary(
  file: File,
  signed: SignedUploadParams,
  onProgress: (percent: number) => void,
): Promise<UploadedAssetMeta> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signed.apiKey);
    formData.append('timestamp', String(signed.timestamp));
    formData.append('signature', signed.signature);
    formData.append('folder', signed.folder);
    formData.append('public_id', signed.publicId);
    formData.append('tags', signed.tags);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', signed.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        resolve({
          public_id: res.public_id,
          url: res.secure_url,
          width: res.width ?? 0,
          height: res.height ?? 0,
          format: res.format,
          bytes: res.bytes,
          type: signed.resourceType,
        });
      } else {
        reject(new Error(`Upload failed (${xhr.status}): ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}
```

#### Orchestrating Multi-File Uploads + UI Tracker State

Track every file by its `clientId`, a UUID generated when the user selects the file in the editor. Upload at most 3 files at once:

```ts
type FileUploadState = {
  file: File;
  status: 'queued' | 'uploading' | 'done' | 'error';
  percent: number;
  result?: UploadedAssetMeta;
  error?: string;
};

// State shape: Record<string /* clientId */, FileUploadState>
async function uploadAllWithConcurrency(
  items: { clientId: string; file: File; signed: SignedUploadParams }[],
  limit = 3,
  onUpdate: (clientId: string, patch: Partial<FileUploadState>) => void,
) {
  const queue = [...items];

  const worker = async () => {
    while (queue.length > 0) {
      const item = queue.shift()!;
      onUpdate(item.clientId, { status: 'uploading', percent: 0, error: undefined });
      try {
        const result = await uploadToCloudinary(item.file, item.signed, (percent) =>
          onUpdate(item.clientId, { percent }),
        );
        onUpdate(item.clientId, { status: 'done', percent: 100, result });
      } catch (err) {
        onUpdate(item.clientId, {
          status: 'error',
          error: err instanceof Error ? err.message : 'Upload failed',
        });
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
```

- Show a progress bar for each `clientId` entry. Add a **Retry** button for any file with `status === 'error'`; retrying re-signs and re-uploads just that file.
- Move on to Step 4 only after every file reaches `status === 'done'`.

### Step 4: Save the Blog in One Atomic Kysely Transaction

After all uploads finish, replace each `clientId` placeholder in the sections/contents payload with the `UploadedAssetMeta` Cloudinary returned. Then send the lightweight JSON to `POST /blogs`.

In the NestJS service:

1. **Check that each `public_id` belongs to the user** before inserting it. This stops a user from attaching another user's Cloudinary asset:

   ```ts
   const expectedPrefix = `${CLOUDINARY_ROOT_FOLDER}/${env}/tmp/${userId}/`;
   if (!asset.public_id.startsWith(expectedPrefix)) {
     throw new BadRequestException('Invalid asset reference');
   }
   ```

2. **Insert everything inside one Kysely transaction:**

   ```ts
   const createdBlog = await this.db.transaction().execute(async (trx) => {
     const blog = await this.blogsRepo.create(blogData, trx);
     // insert sections + section_trees with trx
     // insert contents with trx
     // bulk insert assets (linked to content_id) with trx
     return blog;
   });
   ```

3. **Remove the `temp` tag after the commit**, grouping IDs into `image` and `video`:

   ```ts
   void this.cloudinaryService.markAssetsPermanent(imagePublicIds, 'image');
   void this.cloudinaryService.markAssetsPermanent(videoPublicIds, 'video');
   ```

### Step 5: Clean Up Abandoned Draft Uploads

Files from a user who uploads but never clicks "Publish" keep the `temp` tag. Delete them with a scheduled job (a daily cron or `@nestjs/schedule`) that uses Cloudinary's Search and Admin APIs:

```ts
// Find assets tagged 'temp' older than 24 hours and delete them
const { resources } = await this.cloudinary.search
  .expression('tags=temp AND created_at<1d')
  .max_results(100)
  .execute();

const imageIds = resources.filter((r) => r.resource_type === 'image').map((r) => r.public_id);
const videoIds = resources.filter((r) => r.resource_type === 'video').map((r) => r.public_id);

if (imageIds.length) await this.cloudinary.api.delete_resources(imageIds, { resource_type: 'image' });
if (videoIds.length) await this.cloudinary.api.delete_resources(videoIds, { resource_type: 'video' });
```

### Recommended Build Order

1. Add `createSignedUpload` and `markAssetsPermanent` to `CloudinaryService`, and expose `POST /media/sign`.
2. Sign and upload one image straight to Cloudinary with `curl` or Postman to confirm the signature works.
3. Build `uploadToCloudinary`, the concurrency queue, and the tracker UI in `frontend/`.
4. Connect the final lightweight JSON to the blog/section/content/asset Kysely transaction. Also change `@IsObject()` to `@IsArray()` in `sections.dto.ts`.
5. Add the daily `temp` cleanup job last.

---

## 4. Alternative Approach (Option 2): Hardened Server-Side Async Upload Queue + SSE

Use this approach only if media *must* pass through your backend (for example, server-side virus scanning, private watermarking, or strict pre-upload inspection).

### Required Architecture Changes

1. **Use `multipart/form-data` instead of JSON-embedded files**
   - Send a JSON string field `payload` where each media slot references a temporary `client_file_id` (UUID), alongside separate file fields keyed by that `client_file_id`.
2. **Track status in `assets` instead of mutating `contents.data` on upload**
   - Extend the `assets` table (`backend/src/database/database.types.ts`) with:
     - `status`: `'pending' | 'uploading' | 'ready' | 'failed'`
     - `error_message`: nullable `text`
     - Make `url`, `public_id`, `width`, `height`, `bytes`, `format` nullable while `status` is `'pending'` or `'uploading'`.
   - In `contents.data`, store `{ asset_id, caption }` instead of embedding `url` directly.
   - Each worker updates only its own row: `UPDATE assets SET status = 'ready', url = ..., public_id = ... WHERE id = $assetId`, eliminating `grid` JSON write races and removing the need for `content_id + content_type + index` keys.
3. **Replace `EventEmitter` with a durable job queue**
   - Use **BullMQ (Redis)** or **pg-boss** (Postgres-backed) with a bounded worker concurrency (e.g., 3–5 concurrent uploads) and automatic retries with exponential backoff.
   - Stream large uploads (especially videos) to Multer temporary disk storage rather than `memoryStorage`, and delete temp files in a `finally` block.
4. **Gate blog status**
   - Keep `blogs.status` as `draft` (or introduce a `processing` status) while any linked asset is `pending`/`uploading`.
   - Transition to `published` once all linked assets reach `ready`.
5. **UI progress tracker via SSE + REST fallback**
   - Expose NestJS `@Sse('blogs/:id/upload-progress')` to push `{ assetId, status, percent, errorMessage }` events to the UI.
   - Provide `GET /blogs/:id/assets` so the UI can restore upload tracker state after a page reload.

---

## 5. Comparison Summary

| Dimension | Option 1: Signed Direct Upload (Recommended) | Option 2: Hardened Server Queue + SSE |
| :--- | :--- | :--- |
| **Backend memory / bandwidth** | Minimal (metadata & signatures only) | High (proxies all image/video bytes) |
| **UI progress accuracy** | Native byte-level (`onUploadProgress`) | Server-to-Cloudinary progress via SSE |
| **Infrastructure needed** | NestJS + Cloudinary only | NestJS + Cloudinary + BullMQ/pg-boss (+ Redis) |
| **DB write concurrency** | Single atomic transaction on save | Per-asset status updates + blog status transition |
| **Orphan handling** | Clean up `temp`-tagged assets > 24h | Delete temp files in `finally`; retry failed jobs |

---

## 6. Related Fixes & Code Notes

- In `backend/src/feature/sections/sections.dto.ts` (`CreateNestedSectionWithContentDto`), `contents: CreateContentDto[]` currently uses `@IsObject()` instead of `@IsArray()`, which will reject array payloads during validation and should be updated to `@IsArray()`.
