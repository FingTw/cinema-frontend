import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '@core/interceptors/auth.interceptor';
import { cryptoInterceptor } from '@core/interceptors/crypto.interceptor';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { UserOutline, LogoutOutline, SettingOutline, DesktopOutline, DownOutline, PlayCircleOutline, PictureOutline } from '@ant-design/icons-angular/icons';

const icons = [UserOutline, LogoutOutline, SettingOutline, DesktopOutline, DownOutline, PlayCircleOutline, PictureOutline];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([cryptoInterceptor, authInterceptor])),
    provideAnimationsAsync(),
    provideNzIcons(icons)
  ],
};
