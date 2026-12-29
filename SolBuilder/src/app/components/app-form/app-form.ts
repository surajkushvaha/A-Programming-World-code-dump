import { Component, ElementRef, inject, viewChild, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppInstance } from '../../utility/store.interface';
import { platform } from '@tauri-apps/plugin-os';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import * as monaco from 'monaco-editor';
import { MatIcon } from '@angular/material/icon';
import { debounceTime, fromEvent, pipe } from 'rxjs';
import hljs from 'highlight.js';
import bash from 'highlight.js/lib/languages/bash';

(self as any).MonacoEnvironment = {
  getWorker: () => new Worker(
    URL.createObjectURL(
      new Blob(['self.onmessage = () => {}'], { type: 'application/javascript' })
    )
  )
};

// monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
//   noSemanticValidation: true,
//   noSyntaxValidation: true
// });

// monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
//   noSemanticValidation: true,
//   noSyntaxValidation: true
// });

// monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
//   noSemanticValidation: true,
//   noSyntaxValidation: true
// });

// monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
//   noSemanticValidation: true,
//   noSyntaxValidation: true
// });


@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-app-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatIcon],
  templateUrl: './app-form.html',
  styleUrl: './app-form.scss'
})
export class AppForm {

  currentPlatform = signal(platform());

  editorContainer = viewChild.required<ElementRef<HTMLDivElement>>('editorContainer');

  editorRef = viewChild.required<ElementRef<HTMLElement>>('editorRef');

  private monacoEditor: monaco.editor.IStandaloneCodeEditor | null = null;

  private dialogRef = inject(DialogRef<AppForm>);

  formData = inject(DIALOG_DATA) as {
    action: 'create' | 'edit' | 'view';
    appInstance: AppInstance;
  };

  createMode = signal(true);

  appForm = new FormGroup({
    appname: new FormControl<string>('', { validators: Validators.required, nonNullable: true }),
    description: new FormControl<string>('', { nonNullable: true }),
    executionPath: new FormControl<string>('', { validators: Validators.required, nonNullable: true }),
    type: new FormControl<string>(''),
    stringMatchForConfirm: new FormControl<string>('', { nonNullable: true }),
    isRunThroughScriptFile: new FormControl<boolean>(false, { nonNullable: true }),
    linuxScript: new FormControl<string | null>(null),
    windowScript: new FormControl<string | null>(null),
    logpath: new FormControl<string>('', { nonNullable: true })
  });

  constructor() {
    effect(() => this.effectiveChanges);
  }

  ngOnInit() {
    this.initializeForm();
  }

  ngAfterViewInit() {
    this.formData.action === 'view' ? this.initializeSyntaxHighlighting(): this.initializeMonacoEditor();
  }

  effectiveChanges() {
    if (this.monacoEditor) {
      const control = this.currentPlatform() === 'windows'
        ? this.appForm.get('windowScript')
        : this.appForm.get('linuxScript');

      if (control) {
        control.valueChanges.pipe(takeUntilDestroyed()).subscribe(val => {
          if (val !== this.monacoEditor?.getValue()) {
            this.monacoEditor?.setValue(val || '');
          }
        });

        this.monacoEditor.onDidChangeModelContent(() => {
          const val = this.monacoEditor?.getValue() || '';
          if (val !== control.value) {
            control.setValue(val, { emitEvent: false });
          }
        });
        // onCleanup(() => {
        //   sub1.unsubscribe();
        //   sub2.dispose();
        // });
      }
    }
  }
  submitForm(event: any) {

    console.log('Form Values:', this.appForm.value);
  }

  private initializeForm() {
    if (this.formData) {
      this.createMode.set(this.formData.action === 'create');
      if (!this.createMode()) {
        this.appForm.patchValue(this.formData.appInstance);
      }
    }
  }

  private initializeMonacoEditor() {
    if (!this.editorContainer().nativeElement) return
    this.monacoEditor = monaco.editor.create(this.editorContainer().nativeElement, {
      value: this.currentPlatform() === 'windows'
        ? this.appForm.get('windowScript')?.value || ''
        : this.appForm.get('linuxScript')?.value || '',
      theme: 'vs-dark',
      language: 'bash',
      minimap: { enabled: false },
      automaticLayout: true,
      "semanticHighlighting.enabled": true,
      "fontSize": 14,
      "lineHeight": 24,
      useShadowDOM: false,
      smoothScrolling: true,
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      wrappingIndent: 'indent',
      tabSize: 2,
      insertSpaces: true,
      renderLineHighlight: 'all',
      bracketPairColorization: { enabled: true },
      autoClosingBrackets: 'always',
      formatOnType: true,
    });
    fromEvent(window, 'resize').pipe(debounceTime(200)).subscribe(() => {
      this.monacoEditor?.layout();
    });
  }

  private initializeSyntaxHighlighting() {
    if (!hljs.getLanguage('bash')) hljs.registerLanguage('bash', bash);
    const codeEl = this.editorRef().nativeElement;
    if (!codeEl) return;
    const setAndHighlight = (text: string, lang?: 'bash') => {
      codeEl.textContent = text;
      if (lang) {
        codeEl.className = 'language-' + lang;
      }
      delete codeEl.dataset['highlighted'];
      requestAnimationFrame(() => hljs.highlightElement(codeEl));
    };

    const initial = this.currentPlatform() === 'windows'
      ? this.appForm.get('windowScript')?.value || ''
      : this.appForm.get('linuxScript')?.value || '';

    const initialLang = 'bash';
    setAndHighlight(initial, initialLang);

    // this.monacoEditor?.onDidChangeModelContent(() => {
    //   const val = this.monacoEditor?.getValue() || '';
    //   setAndHighlight(val, initialLang);
    // });
  }
  backBtn() {
    this.monacoEditor?.dispose();
    this.monacoEditor = null;
    this.appForm.reset();
    this.dialogRef.close();
  }
}
