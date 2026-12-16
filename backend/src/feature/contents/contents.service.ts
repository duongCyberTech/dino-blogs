import { Injectable } from '@nestjs/common';
import { CreateContentInput } from './contents.dto';
import { ContentRepositoty } from '../../database/repositories/contents.repository';

@Injectable()
export class ContentsService {
  constructor(
    private readonly contentRepo: ContentRepositoty
  ) { }

  createContent(data: CreateContentInput) {
    return this.contentRepo.create(data)
  }

  fetchContentsBySection(section_id: string) {
    return this.contentRepo.fetchContentsOfSection(section_id);
  }
}
