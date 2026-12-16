import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { MediaService } from './media.service';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import { SignMediaBatchDto } from './media.dto';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';

@Controller('media')
export class MediaController {
  constructor(
    private readonly mediaService: MediaService,
    private readonly cloudinary: CloudinaryService
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  signBatch(
    @CurrentUser('sub') user_id: string,
    @Body() dto: SignMediaBatchDto
  ) {
    return {
      uploads: dto.files.map(f => this.cloudinary.createSignedUpload(user_id, f.clientId, f.resourceType)),
    }
  }
}
