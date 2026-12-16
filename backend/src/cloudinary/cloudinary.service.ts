import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { UpdateApiOptions, UploadApiErrorResponse, UploadApiOptions, UploadApiResponse } from 'cloudinary';
import { Readable } from 'node:stream';
import { v7 as uuidv7 } from 'uuid';
import {
  ALLOWED_IMAGE_FORMATS,
  CLOUDINARY,
  CLOUDINARY_ROOT_FOLDER
} from './cloudinary.constants';

import type {
  CloudinaryClient,
  CloudinaryResourceType,
  SignedUploadParams,
  UploadImageResult,
  UploadTarget
} from './cloudinary.types';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly env: string;
  private readonly apiSecret: string;
  private readonly apiKey: string;
  private readonly cloudName: string;

  constructor(
    @Inject(CLOUDINARY)
    private readonly cloudinary: CloudinaryClient,
    config: ConfigService
  ) {
    this.env = config.get<string>('NODE_ENV', 'dev');
    this.apiKey = config.getOrThrow<string>('CLOUDINARY_API_KEY');
    this.apiSecret = config.getOrThrow<string>('CLOUDINARY_API_SECRET');
    this.cloudName = config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME');
  }

  async uploadImage(buffer: Buffer, target: UploadTarget): Promise<UploadImageResult> {
    const options = this.buildUploadOptions(target);

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(options, (error, res) => {
        if (error || !res) {
          return reject(error ?? new Error('Empty response from Cloudinary'));
        }
        resolve(res);
      });

      Readable.from(buffer).pipe(uploadStream);
    }).catch((err: unknown) => {
      this.logger.error('Cloudinary upload failed', err);
      throw new InternalServerErrorException('Failed to upload image');
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  }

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

  private buildUploadOptions(target: UploadTarget): UploadApiOptions {
    const base = `${CLOUDINARY_ROOT_FOLDER}/${this.env}`;

    const common: UploadApiOptions = {
      resource_type: 'image',
      allowed_formats: [...ALLOWED_IMAGE_FORMATS],
    }

    switch (target.type) {
      case 'user-avatar':
        return {
          ...common,
          folder: `${base}/users/${target.userId}`,
          public_id: 'avatar',
          overwrite: true,
          invalidate: true, // purge CDN cache on overwrite
          transformation: [{ width: 512, height: 512, crop: 'fill', gravity: 'face' }],
        };

      case 'blog-cover':
        return {
          ...common,
          folder: `${base}/blogs/${target.blogId}`,
          public_id: 'cover',
          overwrite: true,
          invalidate: true,
          tags: [`blog:${target.blogId}`],
        };

      case 'blog-media':
        return {
          ...common,
          folder: `${base}/blogs/${target.blogId}/media`,
          public_id: uuidv7(),
          overwrite: false,
          tags: [`blog:${target.blogId}`],
        };
      case 'content-media':
        return {
          ...common,
          folder: `${base}/blogs/${target.contentId}/content-media`,
          public_id: uuidv7(),
          overwrite: false,
          tags: [`content:${target.contentId}`],
        }
    }
  }
}