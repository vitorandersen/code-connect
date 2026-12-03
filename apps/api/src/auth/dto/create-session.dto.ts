import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({ example: 'ada@example.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'correct-horse-battery', format: 'password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
