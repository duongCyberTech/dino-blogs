import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SectionsService } from './sections.service';
import { CreateSectionDto } from './sections.dto';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';

@ApiTags('Sections')
@Controller('sections')
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  createSection(@Body() dto: CreateSectionDto) {
    return this.sectionsService.createNewSection(dto);
  }

  @Get('/blog/:blog_id')
  sectionsOfBlog(
    @Param('blog_id') blog_id: string
  ) {
    return this.sectionsService.fetchRootSectionsOfBlog(blog_id);
  }
}
