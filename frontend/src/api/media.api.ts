import { apiRequest } from './client';

export type CloudinaryResourceType = 'image' | 'video';

export interface SignMediaItem {
  clientId: string;
  resourceType: CloudinaryResourceType;
}

export interface SignedUploadParams {
  clientId: string;
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  tags: string;
  resourceType: CloudinaryResourceType;
}

export interface SignMediaBatchResponse {
  uploads: SignedUploadParams[];
}

export interface CreateAssetInput {
  public_id: string;
  version: number;
  signature: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export function signMediaBatchApi(
  accessToken: string,
  files: SignMediaItem[],
): Promise<SignMediaBatchResponse> {
  return apiRequest<SignMediaBatchResponse>('/media', {
    method: 'POST',
    accessToken,
    body: { files },
  });
}

interface CloudinaryUploadApiResponse {
  public_id: string;
  version: number;
  signature: string;
  secure_url: string;
  url?: string;
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  error?: { message?: string };
}

export async function uploadFileToCloudinary(
  file: File,
  signed: SignedUploadParams,
): Promise<CreateAssetInput> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signed.apiKey);
  formData.append('timestamp', String(signed.timestamp));
  formData.append('signature', signed.signature);
  formData.append('folder', signed.folder);
  formData.append('public_id', signed.publicId);
  formData.append('tags', signed.tags);

  const response = await fetch(signed.uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as CloudinaryUploadApiResponse | null;

  if (!response.ok || !data || data.error) {
    throw new Error(data?.error?.message || `Failed to upload "${file.name}" to Cloudinary.`);
  }

  return {
    public_id: data.public_id,
    version: Number(data.version),
    signature: data.signature,
    url: data.secure_url || data.url || '',
    format: data.format || 'bin',
    width: Number(data.width ?? 0),
    height: Number(data.height ?? 0),
    bytes: Number(data.bytes ?? file.size),
  };
}
