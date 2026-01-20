/*!
 * Copyright © Orderful Inc.
 */
import { Module } from '@nestjs/common';
import { TransformationsTemplateRepository } from './repositories/transformationsTemplate.repository';
import { dirPathProvider } from './repositories/providers';

@Module({
  providers: [dirPathProvider, TransformationsTemplateRepository],
  exports: [TransformationsTemplateRepository],
})
export class SimplifiedSchemaModule {}
