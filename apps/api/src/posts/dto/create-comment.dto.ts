import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: 'Quanto tempo você levou para finalizar esse projeto?',
    minLength: 1,
    maxLength: 1000,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(1, 1000)
  body: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Comment to reply to. A reply to a reply is attached to its top-level ' +
      'comment, so threads stay one level deep.',
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
