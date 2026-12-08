import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HU_FORM_FIELD_IMPORTS, HU_RADIO_IMPORTS, HuButton, HuIcon, HuSelect, HuSelectOption, HuToastService } from '@ucme-ui/angular';
import { DocExample } from '../doc-example.component';
import { DocPage } from '../doc-page.component';

@Component({
  selector: 'app-form-field-doc',
  imports: [ReactiveFormsModule, DocPage, DocExample, HU_FORM_FIELD_IMPORTS, HU_RADIO_IMPORTS, HuButton, HuIcon, HuSelect],
  template: `
    <app-doc-page slug="form-field">
      <app-doc-example title="Label, yardım metni, zorunlu" [code]="basicCode">
        <div class="field">
          <hu-form-field label="Ad Soyad" hint="Nüfus cüzdanındaki gibi yazın." required>
            <input huInput placeholder="Örn. Ayşe Yılmaz" />
          </hu-form-field>
        </div>
      </app-doc-example>

      <app-doc-example title="Prefix ve suffix" [code]="affixCode">
        <div class="stack field">
          <hu-form-field label="Arama">
            <hu-icon huPrefix name="search" [size]="16" />
            <input huInput type="search" placeholder="Ders ara…" />
          </hu-form-field>
          <hu-form-field label="Şifre">
            <hu-icon huPrefix name="lock" [size]="16" />
            <input huInput [type]="show() ? 'text' : 'password'" value="gizli-sifre" />
            <button huSuffix hu-button variant="ghost" size="sm" iconOnly type="button"
                    [attr.aria-label]="show() ? 'Şifreyi gizle' : 'Şifreyi göster'" (click)="show.set(!show())">
              <hu-icon name="eye" [size]="16" />
            </button>
          </hu-form-field>
        </div>
      </app-doc-example>

      <app-doc-example
        title="Otomatik hata mesajları"
        description="Alana dokunup çıkın veya Gönder'e basın: validator hataları Türkçe mesaja çevrilir."
        [code]="formCode"
      >
        <form class="stack field" [formGroup]="form" (ngSubmit)="form.markAllAsTouched()">
          <hu-form-field label="E-posta" required>
            <hu-icon huPrefix name="mail" [size]="16" />
            <input huInput type="email" formControlName="email" />
          </hu-form-field>
          <hu-form-field label="Öğrenci numarası" hint="9 haneli" required>
            <input huInput formControlName="studentNo" inputmode="numeric" />
          </hu-form-field>
          <div><button hu-button type="submit">Gönder</button></div>
        </form>
      </app-doc-example>

      <app-doc-example
        title="Hatalı alana odaklan (huFocusInvalid)"
        description="Uzun formlarda eksik alanı bulmak zordur. huFocusInvalid eklenen form geçersizken gönderilirse ilk hatalı alana kaydırır ve odaklanır; ekran okuyucu alanın adını ve hata mesajını okur. Bir alanı boş bırakıp Gönder'e basın."
        [code]="focusCode"
      >
        <form class="stack field" [formGroup]="survey" huFocusInvalid (ngSubmit)="sendSurvey()">
          <hu-form-field label="Ad Soyad" required>
            <input huInput formControlName="name" autocomplete="name" />
          </hu-form-field>
          <hu-form-field label="Fakülte" required>
            <hu-select formControlName="faculty" [options]="faculties" placeholder="Fakülte seçin" />
          </hu-form-field>
          <hu-form-field label="Son iki haftada kendinizi ne sıklıkla yorgun hissettiniz?" required>
            <hu-radio-group formControlName="tired">
              @for (o of likert; track o.value) {
                <hu-radio [value]="o.value">{{ o.label }}</hu-radio>
              }
            </hu-radio-group>
          </hu-form-field>
          <hu-form-field label="Eklemek istedikleriniz">
            <textarea huInput formControlName="note" rows="3"></textarea>
          </hu-form-field>
          <div><button hu-button type="submit">Gönder</button></div>
        </form>
      </app-doc-example>

      <app-doc-example title="Sabit hata" description="error input'u verilirse her zaman gösterilir." [code]="errorCode">
        <div class="field">
          <hu-form-field label="Kullanıcı adı" error="Bu kullanıcı adı alınmış.">
            <input huInput value="admin" />
          </hu-form-field>
        </div>
      </app-doc-example>
    </app-doc-page>
  `,
  styles: `.field { max-width: 24rem; }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldDoc {
  protected readonly show = signal(false);
  private readonly toast = inject(HuToastService);

  protected readonly faculties: HuSelectOption[] = ['Mühendislik', 'Fen', 'Edebiyat', 'Tıp'].map((f) => ({
    label: `${f} Fakültesi`,
    value: f,
  }));
  protected readonly likert = ['Hiç', 'Biraz', 'Orta', 'Oldukça', 'Çok fazla'].map((label, i) => ({ label, value: i }));

  protected readonly survey = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    faculty: [null as string | null, Validators.required],
    tired: [null as number | null, Validators.required],
    note: [''],
  });

  protected sendSurvey(): void {
    if (this.survey.valid) this.toast.success('Yanıtlarınız kaydedildi.');
  }
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    studentNo: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
  });

  protected readonly basicCode = `
<hu-form-field label="Ad Soyad" hint="Nüfus cüzdanındaki gibi yazın." required>
  <input huInput placeholder="Örn. Ayşe Yılmaz" />
</hu-form-field>`;

  protected readonly affixCode = `
<hu-form-field label="Arama">
  <hu-icon huPrefix name="search" [size]="16" />
  <input huInput type="search" />
</hu-form-field>

<hu-form-field label="Şifre">
  <input huInput [type]="show() ? 'text' : 'password'" />
  <button huSuffix hu-button variant="ghost" size="sm" iconOnly aria-label="Göster" (click)="show.set(!show())">
    <hu-icon name="eye" [size]="16" />
  </button>
</hu-form-field>`;

  protected readonly formCode = `
form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  studentNo: ['', [Validators.required, Validators.pattern(/^\\d{9}$/)]],
});

<hu-form-field label="E-posta" required>
  <input huInput type="email" formControlName="email" />
</hu-form-field>

// Mesajları değiştirmek için:
providers: [provideHuErrorMessages({ pattern: 'Geçersiz biçim.' })]`;

  protected readonly focusCode = `
<form [formGroup]="form" huFocusInvalid (ngSubmit)="save()">
  <hu-form-field label="Ad Soyad" required>
    <input huInput formControlName="name" />
  </hu-form-field>
  <hu-form-field label="Fakülte" required>
    <hu-select formControlName="faculty" [options]="faculties" />
  </hu-form-field>
  <button hu-button type="submit">Gönder</button>
</form>

// Geçersizken gönderilince: tüm alanlar dokunulmuş sayılır (hatalar görünür),
// ilk hatalı alana kaydırılıp odaklanılır. save() içinde yalnızca geçerliyse kaydedin:
save() {
  if (this.form.invalid) return;
  …
}`;

  protected readonly errorCode = `
<hu-form-field label="Kullanıcı adı" error="Bu kullanıcı adı alınmış.">
  <input huInput />
</hu-form-field>`;
}
