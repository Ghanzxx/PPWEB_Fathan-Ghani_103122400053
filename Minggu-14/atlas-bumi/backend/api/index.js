'use strict';

require('dotenv/config');
const express = require('express');
const helmetModule = require('helmet');
const { ValidationPipe } = require('@nestjs/common');
const { NestFactory } = require('@nestjs/core');
const { ExpressAdapter } = require('@nestjs/platform-express');
const { AppModule } = require('../dist/src/app.module');

const helmet = helmetModule.default || helmetModule;

const server = express();
let initPromise = null;

function getAllowedOrigins() {
  const fromEnv = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return Array.from(
    new Set(['http://localhost:5173', 'http://localhost:3000', ...fromEnv]),
  );
}

async function bootstrapServer() {
  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(
        AppModule,
        new ExpressAdapter(server),
      );

      app.use(
        helmet({
          crossOriginResourcePolicy: { policy: 'cross-origin' },
        }),
      );

      app.enableCors({
        origin: getAllowedOrigins(),
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      });

      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
        }),
      );

      await app.init();
    })();
  }

  return initPromise;
}

module.exports = async function handler(req, res) {
  try {
    await bootstrapServer();
    return server(req, res);
  } catch (err) {
    // Reset initPromise agar request berikutnya bisa mencoba ulang bila cold start gagal
    initPromise = null;
    console.error('Gagal menginisialisasi NestJS serverless:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        statusCode: 500,
        message: 'Internal server error saat inisialisasi backend.',
      }),
    );
  }
};
