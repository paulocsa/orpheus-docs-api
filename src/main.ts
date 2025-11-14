import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// import { Logger } from '@nestjs/common';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import { SupabaseService } from './supabase.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Habilita CORS para todas as origens (ajuste conforme necessário)
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Swagger
  const { SwaggerModule, DocumentBuilder } = await import('@nestjs/swagger');
  const config = new DocumentBuilder()
    .setTitle('Orpheus API')
    .setDescription(
      'Documentação da API Orpheus.\n\nPara testar endpoints protegidos, clique em "Authorize" no topo da documentação e insira seu token JWT do Supabase no formato: Bearer <token>.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Aguarda o app iniciar para acessar o DI
  const connection = app.get<Connection>(getConnectionToken());

  // Mensagem de erro, se houver
  let mongoStatusShown = false;
  connection.on('error', (err: unknown) => {
    if (!mongoStatusShown) {
      console.error('❌ Erro ao conectar ao banco MongoDB!');
      mongoStatusShown = true;
    }
    if (err && typeof err === 'object' && 'message' in err) {
      console.error(
        '❌ Erro ao conectar ao MongoDB:',
        (err as { message?: string }).message,
      );
    } else {
      console.error('❌ Erro ao conectar ao MongoDB:', err);
    }
  });

  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  const baseUrl = `http://localhost:${port}`;
  console.log(`\n🚀 API rodando em: ${baseUrl}`);
  console.log(`📚 Documentação Swagger: ${baseUrl}/docs`);

  // Mensagem de conexão ao final
  if (Number(connection.readyState) === 1) {
    console.log('✅ Conectado ao banco MongoDB!');
    mongoStatusShown = true;
  } else {
    connection.once('connected', () => {
      if (!mongoStatusShown) {
        console.log('✅ Conectado ao banco MongoDB!');
        mongoStatusShown = true;
      }
    });
    connection.once('error', () => {
      if (!mongoStatusShown) {
        console.error('❌ Erro ao conectar ao banco MongoDB!');
        mongoStatusShown = true;
      }
    });
  }

  // Testa conexão ao Supabase ao final
  try {
    const supabaseService = app.get(SupabaseService);
    await supabaseService
      .getClient()
      .auth.getUser()
      .then(() => {
        console.log('✅ Conectado ao Supabase!');
      })
      .catch((err: unknown) => {
        if (err && typeof err === 'object' && 'message' in err) {
          console.error(
            '❌ Erro ao conectar ao Supabase:',
            (err as { message?: string }).message,
          );
        } else {
          console.error('❌ Erro ao conectar ao Supabase:', err);
        }
      });
  } catch (err) {
    if (err && typeof err === 'object' && 'message' in err) {
      console.error(
        '❌ Erro ao inicializar SupabaseService:',
        (err as { message?: string }).message,
      );
    } else {
      console.error('❌ Erro ao inicializar SupabaseService:', err);
    }
  }
}
void bootstrap();
