import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase.service';
import { ApiBody, ApiOperation } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login com Supabase' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'usuario@email.com' },
        password: { type: 'string', example: 'suasenha123' },
      },
      required: ['email', 'password'],
    },
    examples: {
      exemplo: {
        summary: 'Exemplo de login',
        value: {
          email: 'usuario@email.com',
          password: 'suasenha123',
        },
      },
    },
  })
  async login(@Body() body: { email: string; password: string }) {
    const { email, password } = body;
    if (!email || !password) {
      throw new BadRequestException('Email e senha são obrigatórios');
    }
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw new BadRequestException(error.message);
    }
    return data;
  }
}
