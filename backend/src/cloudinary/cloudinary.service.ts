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
  UploadImageResult,
  UploadTarget
} from './cloudinary.types';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly env: string;

  constructor(
    @Inject(CLOUDINARY)
    private readonly cloudinary: CloudinaryClient,
    config: ConfigService
  ) {
    this.env = config.get<string>('NODE_ENV', 'dev');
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