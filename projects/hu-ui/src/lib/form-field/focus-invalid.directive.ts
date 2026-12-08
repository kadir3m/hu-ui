import { Directive, ElementRef, Injector, afterNextRender, inject } from '@angular/core';
import { ControlContainer } from '@angular/forms';

const FOCUSABLE =
  'input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/**
 * Geçersiz bir form gönderildiğinde tüm alanları "dokunulmuş" sayar (hatalar görünür),
 * ilk hatalı alanı ortalayarak kaydırır ve ona odaklanır. Odak gelince alanın hata
 * mesajı da ekran okuyucuda okunur; uzun formlarda (anketler gibi) hangi alanın eksik
 * olduğu böylece bulunur.
 *
 * @example
 * <form [formGroup]="form" huFocusInvalid (ngSubmit)="save()">…</form>
 */
@Directive({
  selector: 'form[huFocusInvalid]',
  host: { '(submit)': 'onSubmit()' },
})
export class HuFocusInvalid {
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef);
  private readonly container = inject(ControlContainer, { self: true, optional: true });
  private readonly injector = inject(Injector);

  protected onSubmit(): void {
    const control = this.container?.control;
    if (!control || !control.invalid) return;
    control.markAllAsTouched();
    // Hata durumları bir sonraki çizimde DOM'a yansır
    afterNextRender(() => this.focusFirstInvalid(), { injector: this.injector });
  }

  /** İlk geçersiz alana kaydırır ve odaklanır. Formu kendiniz doğruluyorsanız elle de çağırabilirsiniz. */
  focusFirstInvalid(): boolean {
    const root = this.form.nativeElement;
    const invalid = root.querySelector<HTMLElement>(
      '[aria-invalid="true"], .ng-invalid:not(form):not([formGroupName]):not([formArrayName]):not([ngModelGroup])',
    );
    if (!invalid) return false;
    const target = invalid.matches(FOCUSABLE) ? invalid : invalid.querySelector<HTMLElement>(FOCUSABLE);
    (target ?? invalid).scrollIntoView({ block: 'center', behavior: 'smooth' });
    target?.focus({ preventScroll: true });
    return !!target;
  }
}
