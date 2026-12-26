import {
  ApplicationRef,
  createComponent,
  DestroyRef,
  DOCUMENT,
  EnvironmentInjector,
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { ToastRegionComponent } from './toast-region';
import { FrogToast } from './toast.service';

/**
 * `bootstrapApplication(App, { providers: [provideFrogToast()] })`.
 * At app start it puts the one <fr-toast-region> into <body>, with its live regions empty
 * and ready, and attaches it to change detection. Removed when the app is
 * destroyed.
 */
export function provideFrogToast(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const appRef = inject(ApplicationRef);
      const document = inject(DOCUMENT);
      const ref = createComponent(ToastRegionComponent, {
        environmentInjector: inject(EnvironmentInjector),
      });
      appRef.attachView(ref.hostView);
      document.body.appendChild(ref.location.nativeElement);
      inject(FrogToast).attachRegion();
      inject(DestroyRef).onDestroy(() => {
        ref.destroy();
        (ref.location.nativeElement as HTMLElement).remove();
      });
    }),
  ]);
}
