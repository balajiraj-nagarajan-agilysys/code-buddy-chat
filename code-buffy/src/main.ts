import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { SimpleCodeBuddy } from './app/simple-code-buddy';

bootstrapApplication(SimpleCodeBuddy, appConfig)
  .catch((err) => console.error(err));