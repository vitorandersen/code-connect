import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto.js';

export const POST_SORTS = ['-createdAt', '-likes'] as const;
export type PostSort = (typeof POST_SORTS)[number];

export class ListPostsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    maxLength: 200,
    example: 'react acessibilidade',
    description:
      'Full-text search over title, description and code. Every word must ' +
      'match, as a prefix ("reac" finds "React").',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(200)
  q?: string;

  @ApiPropertyOptional({
    enum: POST_SORTS,
    default: '-createdAt',
    description: '-createdAt: newest first; -likes: most liked first',
  })
  @IsOptional()
  @IsIn(POST_SORTS)
  sort: PostSort = '-createdAt';
}
