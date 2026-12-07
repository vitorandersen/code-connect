import { ApiProperty } from '@nestjs/swagger';

/** The public face of a post or comment author. */
export class AuthorDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Júlio Andrade' })
  name: string;

  @ApiProperty({
    example: 'julio',
    description: 'Shown as @handle; the local part of the email',
  })
  handle: string;

  static from(user: { id: string; name: string; email: string }): AuthorDto {
    const dto = new AuthorDto();
    dto.id = user.id;
    dto.name = user.name;
    dto.handle = user.email.split('@')[0];
    return dto;
  }
}
