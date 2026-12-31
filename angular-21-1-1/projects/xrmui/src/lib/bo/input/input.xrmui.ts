import { NgClass, NgTemplateOutlet } from '@angular/common';
import { Component, computed, DestroyRef, effect, ElementRef, EventEmitter, inject, input, Input, isSignal, model, OnChanges, output, Output, QueryList, Signal, signal, SimpleChanges, ViewChild, ViewChildren, ChangeDetectionStrategy, TemplateRef, ViewEncapsulation, untracked, OnDestroy } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ViewContainerRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { ISelectable } from '../api/iselectable.interface';
import { ISearchService } from '../api/isearchservice.interface';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { createOptionSetValue, OptionSetValue } from '../api/optionsetvalue.interface';
import { MultiOptionSetValue } from '../api/multioptionsetvalue.interface';
import { ChangeScopeDirective } from '../changedscope/changedscope.directive';
import { EntityReference } from '../api/entityreference.interface';
import { FormScopeDirective } from '../form/formscope.directive';
import { nFormater } from '../models/nformat.model';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { XrmuiIcon } from "../icon/icon.xrmui";

export const NAVIGATIONKEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape', 'Tab', 'Enter', 'Backspace', 'Delete', 'End', 'Home', 'Shift', 'CapsLock', 'Insert', 'PageUp', 'PageDown', 'PageDown', 'PageDown'];
export const NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
export const DECIMALS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ','];
export const CTRL_KEYS = ['c', 'C', 'v', 'V', 'x', 'X'];

const bo_counter = {
  lastName: 0,
  lastId: 0
}
const bo_nextName = function () {
  bo_counter.lastName++;
  return `bo_name_${bo_counter.lastName}`
}


const bo_nextId = function () {
  bo_counter.lastId++;
  return `bo_id_${bo_counter.lastId}`;
}

@Component({
  selector: 'xrmui-input',
  templateUrl: './input.xrmui.html',
  styleUrl: './input.xrmui.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
  imports: [FormsModule, NgClass, MatIcon, TextFieldModule, MatDatepickerModule, MatCheckboxModule, XrmuiIcon, NgTemplateOutlet]
})
export class XrmuiInput implements OnDestroy {
  @ViewChild('inputfield') searchElement?: ElementRef<HTMLInputElement | HTMLButtonElement>;
  @ViewChild('textareafield') textareaElement?: ElementRef;
  @ViewChild('datefield') datefieldElement?: ElementRef;
  @ViewChildren('option') options!: QueryList<ElementRef<HTMLDivElement>>;
  @ViewChild('suggestionsTemplate') suggestionsTemplate!: TemplateRef<unknown>;

  private overlay = inject(Overlay);
  private viewContainerRef = inject(ViewContainerRef);
  private overlayRef?: OverlayRef;

  private changeScope = inject(ChangeScopeDirective, { optional: true, host: true });
  private formScope = inject(FormScopeDirective, { optional: true, host: true });

  private destroyRef = inject(DestroyRef);
  private blurThead?: any;

  readonly setdefaultitem: ISelectable = {
    id: "-999999",
    name: "--clear value--"
  }

  readonly selectall: ISelectable = {
    id: "-999999",
    name: "Select all"
  }

  label = input<string>('');
  _shortLabel = input<boolean | 'above' | undefined>(undefined, { alias: 'short-label' });

  shortLabel = computed(() => {
    const sl = this._shortLabel();
    if (sl) return sl;
    if (this.formScope) {
      if (this.formScope.formScope().labeltype == "short") return true;
      if (this.formScope.formScope().labeltype == "above") return "above";
    }
    return false;
  });

  placeholder = input<string>('');

  value = model<string | number | Date | boolean | null | undefined>(null);
  private _initialValue = signal<string | number | Date | boolean | null | undefined>(undefined);
  _disabled = input<boolean | undefined>(undefined, { alias: 'disabled' });
  disabled = computed(() => {

    const d = this._disabled();
    if (d != undefined) {
      return d;
    }

    if (this.formScope && this.formScope.formScope().disabled != undefined) {
      return this.formScope.formScope().disabled ?? false;
    }

    return false;
  });

  _showlock = input<boolean | undefined>(undefined, { alias: 'showlock' });
  showlock = computed(() => {
    const sl = this._showlock();
    if (sl != undefined) {
      return sl;
    }

    if (this.formScope && this.formScope.formScope().showlock != undefined) {
      return this.formScope.formScope().showlock ?? true;
    }
    return true;
  });

  required = input<boolean>(false);
  type = model<'text' | 'number' | 'password' | 'checkbox' | 'file'| 'email'>('text');

  acceptFileTypes = input<string>('');
  multiFiles = input<boolean>(false);
  uploadFiles = output<FileList>();
  maxFileSize = input<number>(-1);

  name = input<string>(bo_nextName());
  inputid = input<string>(bo_nextId())
  setfocus = model<boolean>(false);
  autocomplete = input<ISearchService | null>(null);
  selectable = input<ISelectable[] | null>(null);
  selected = model<ISelectable | undefined>(undefined);
  multiselected = model<ISelectable[] | undefined>(undefined);
  optionsetvalue = input<OptionSetValue | null>(null);
  multioptionsetvalue = input<MultiOptionSetValue | null>(null);
  entityreference = input<EntityReference | null>(null);
  onselect = output<ISelectable | undefined>();
  error = model<boolean>(false);
  validate = model<'number' | 'decimal' | 'date' | 'checkbox' | 'email' | null>(null);
  decimals = input<number | undefined>(undefined);
  onfocusEvent = output<void>({ alias: 'focus' });
  onblurEvent = output<void>({ alias: 'blur' });
  click = output<void>();
  resizeable = input<boolean>(true);
  info = input<string | null>(null);
  notdark = input<boolean>(false);
  _autoopenonblank = input<boolean | undefined>(undefined, { alias: "autoopenonblank" });
  nullable = input<boolean>(true);

  release = input<number | null>(null);
  released = output<void>();

  isautocomplete = computed(() => this.autocomplete() != null);
  isselectable = computed(() => !this.isautocomplete() && this.selectable() != null);
  ismultible = computed(() => this.multiselected() != undefined);

  inputalign = input<'left' | 'right' | null>(null);

  hasToolIcon = computed(() => {
    if (this.toolIcon()?.length ?? 0 > 0) return true;
    const re = this.entityreference();
    if (re && this.autocomplete() && !this.disabled() && re.id$()) {
      return true;
    }
    return false;
  })

  autoopenonblank = computed(() => {
    const au = this._autoopenonblank();
    if (au != undefined) {
      return au;
    }

    if (this.formScope && this.formScope.formScope().autoopenonblank != undefined) {
      return this.formScope.formScope().autoopenonblank ?? false;
    }
    return false;
  });

  itemTemplate = input<TemplateRef<{ $implicit: ISelectable }> | undefined>();

  decimalsUsed = output<number>();
  onEnter = output<void>();

  toolIcon = input<string | null>(null);
  toolClick = output<void>();
  toolTitle = input<string>('');

  numberoflines = input(1);
  maxlength = input<number | null>(null);

  hasfocus = signal(false);
  search: string = '';

  // private items: ISelectable[] | null = null;
  itemlist = signal<ISelectable[]>([]);
  showitems = signal(false);
  searchthread: any | null = null;
  searchnumber: number = 0;

  current?: ISelectable;
  currentindex = signal<number>(-1);

  shadowValue = signal<string>('');
  shadowValueLog = input<boolean>(false);
  shadowDate = signal<Date | null>(null);

  shadowBool = signal<boolean>(false);

  isselect = computed(() => {
    const s = this.selectable();
    if (s && s.length > 0) return true;
    return false;
  });

  isnumber = computed(() => this.validate() == 'decimal' || this.validate() == 'number');

  inputclasses = computed(() => {
    if (this.inputalign() == 'left') return 'left';
    if (this.inputalign() == 'right') return 'right';

    if (this.isnumber() && this.formScope?.formScope().inputalign == 'left') return 'left';
    if (this.isnumber() && this.formScope?.formScope().inputalign == 'right') return 'right';

    if (!this.isnumber()) return this.type();
    return this.type() + ' ' + 'number';
  });


  isover = signal<boolean>(false);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.blurThead) {
        clearTimeout(this.blurThead);
      }
    });

    effect(() => this._initialValue.set(this.value()));

    effect(() => {
      const sf = this.setfocus();
      if (sf == true) {
        this.focusMe(undefined);
        setTimeout(() => {
          this.setfocus.set(false);
        }, 10);
      }
    });

    effect(() => {
      const type = this.type();
      const validate = this.validate();
      if (type == 'number' && validate == null) {
        this.validate.set('decimal');
      }

      if (type == 'checkbox' && validate != 'checkbox') {
        this.validate.set('checkbox');
      }

      if (type == 'email' || validate == 'email') {
        this.validate.set('email');
        this.type.set('email');
      }
    });

    effect(() => {
      const value = this.value();
      if (value == null) {
        this.shadowValue.set(''); this.shadowValueLogging("1: value == null");
        this.shadowDate.set(null);
        this.shadowBool.set(false);
        return;
      }

      if (this.validate() == 'decimal' || this.validate() == 'number') {
        this.setNumberValueString();
        return;
      }

      if (this.validate() == 'date') {
        this.shadowDate.set(value as Date);
        return;
      }

      if (this.validate() == 'checkbox') {
        this.shadowBool.set(value as boolean);
        return;
      }

      this.shadowValue.set(value.toString()); this.shadowValueLogging("2: toString()");
    });

    effect(() => {
      const osv = this.optionsetvalue();
      const sels = this.selectable();
      if (osv) {
        const n = osv.name$() ?? '';
        this.shadowValue.set(n); this.shadowValueLogging("3: n");
      }

      if (osv && sels && sels.length > 0) {
        const v = osv.value$();
        if (v != undefined) {
          const sel = sels.find(r => r.id == v.toString());
          if (sel) {
            this.selected.set(sel);
          }
        } else {
          this.selected.set(undefined);
        }
      };
    });

    effect(() => {
      const mus = this.multioptionsetvalue();
      if (mus) {
        const selectable = this.selectable();
        if (selectable && selectable.length > 0) {
          const values = mus.values();
          if (values.length == 0) {
            this.multiselected.set([]);
          } else {
            const next: ISelectable[] = [];
            values.forEach(v => {
              const id = (untracked(() => v.value$()) ?? -1).toString();
              const s = selectable.find(s => s.id == id);
              if (s) {
                next.push(s);
              }
            });
            this.multiselected.set(next);
          }
        }
      }
    });


    effect(() => {
      const re = this.entityreference();
      if (re) {
        const name = re.name$() ?? '';
        this.shadowValue.set(name); this.shadowValueLogging("4: re.name");
      }
    });

    effect(() => {
      const ap = this.autocomplete();
      if (ap) {
        const next = ap.items();
        this.bindItems(next);
      }
    });

    effect(() => {
      const _sels = this.selectable();
      const isnullable = untracked(() => this.nullable());
      const multi = untracked(() => this.ismultible());
      if (_sels && _sels.length > 0) {
        const sels = [..._sels];
        if (this.nullable() && !multi && sels[0] != this.setdefaultitem) {
          sels.unshift(this.setdefaultitem);
        }
        if (multi && sels[0] != this.selectall) {
          sels.unshift(this.selectall);
        }

        this.bindItems(sels);
        const sel = this.selected();
        if (sel) {
          this.shadowValue.set(sel.name ?? ''); this.shadowValueLogging("5: sel.name");
          this.current = sel;
          const ci = sels.findIndex(s => s.id == sel.id);
          if (ci >= 0) {
            this.currentindex.set(ci);
          }
        } else {
          this.shadowValue.set(this.setdefaultitem.name ?? ''); this.shadowValueLogging("6: setdefaultitemname");
          this.currentindex.set(-1);
        }
      }
    });

    effect(() => {
      const si = this.showitems();
      if (si) {
        this.showAutocompleteSuggestions();
      } else {
        this.hideAutocompleteSuggestions();
      }
    });

    effect(() => {
      const sels = this.selectable();
      if (sels && sels.length > 0) {
        const re = this.entityreference();
        if (re && re.id$()) {
          const sel = sels.find(s => s.id == re.id$());
          if (sel) {
            this.selected.set(sel);
          }
        }
      }
    });
  }

  private lastBind = [] as ISelectable[];

  allIsSelected = computed(() => this.ismultible() && this.selectable()?.length == this.multiselected()?.length);


  private bindItems(values: ISelectable[]) {
    const same = values.length === this.lastBind.length &&
      values.every(v => this.lastBind.includes(v));

    if (same) {
      return;
    }

    this.lastBind = values;
    this.itemlist.set(values);
    this.expandedItems = new Map<ISelectable, ISelectable[]>();
  }


  pickDate(d: MatDatepickerInputEvent<any, any>) {
    this.shadowDate.set(d.value);
    this.value.set(d.value);
    this.notifyOnChange();
  }

  formatNumber(n: number): string {
    if (Math.abs(n) < 1e21) {
      return n.toLocaleString('fullwide', { useGrouping: false });
    } else {
      // fallback for very large numbers beyond JS number precision
      return n.toString();
    }
  }

  onValueChanged() {
    const _i = untracked(() => this._initialValue());
    const sv = this.shadowValue();
    if (sv == '' || sv == null || sv == undefined) {
      if (this.nullable() == true) {
        this.value.set(null);
      } else {
        this.value.set('');
      }
      this.notifyIfNeeded(_i);
    } else {
      switch (this.validate()) {
        case 'number': {
          // sync value on blue ... this is to early
          return;
        }
        case 'decimal': {
          // syncvalue on blur ... this is to early
          return;
        }
        case 'email': {
          // syncvalue on on blur
          return;
        }
        default:
          this.value.set(sv);
          this.searchbyname();
      }
    }
  }

  onCheckboxToggle() {
    this.value.set(this.shadowBool());
    this.notifyOnChange();
  }

  onFocus() {
    this.hasfocus.set(true);
    this.onfocusEvent.emit();

    if (this.autoopenonblank() && this.autocomplete()) {
      const cv = this.shadowValue() ?? '';
      if (cv == '') {
        this.searchbyname(true);
      }
    }
  }

  private autoRefocus() {
    if (this.blurThead) {
      clearTimeout(this.blurThead);
    }
    this.focusMe(undefined, false);
  }


  onBlur() {
    this.handleNumber();
    this.blurThead = setTimeout(() => {
      if (this.expanding) {
        this.expanding = false;
        this.focusMe(undefined, false);
        return;
      }

      this.hasfocus.set(false);
      this.showitems.set(false);

      const sel = this.selected();

      const sv = this.shadowValue();

      const re = this.entityreference();

      if (!re && sel && sel.name != sv) {
        this.selected.set(undefined);
        this.onselect.emit(undefined);
        this.shadowValue.set(''); this.shadowValueLogging("7: sel ''");
        this.notifyOnChange();
      }

      if (re && re.name$() != sv) {
        re.set(undefined, undefined);
        this.onselect.emit(undefined);
        this.shadowValue.set(''); this.shadowValueLogging("8: re ''")
        this.notifyOnChange();
      }

      const validate = this.validate();
      if (validate == 'decimal' || validate == 'number') {
        this.setNumberValueString();
      }

      if (validate == 'email') {
        const valid = this.searchElement!.nativeElement.checkValidity();
        if (valid) {
          this.error.set(false);
          this.value.set(sv);
          this.notifyOnChange();
        } else {
          this.error.set(true);
        }
      }

      this.onblurEvent.emit();
    }, 200);
  }

  onBlurCheckbox() {
    setTimeout(() => {
      this.hasfocus.set(false);
      this.onblurEvent.emit();
    }, 200);
  }

  onBlurDate() {
    setTimeout(() => {
      this.hasfocus.set(false);
      this.onblurEvent.emit();
    }, 200);
  }

  ondown(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    this.next(1);

  }

  onup(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    this.next(-1);
  }


  openSelect() {
    this.showitems.set(true);
  }

  onenter(e: Event) {
    e.stopPropagation();
    e.preventDefault();


    if (this.current && this.current.expandable == true && !this.isexpanded(this.current)) {
      this.expand(e, this.current);
      return;
    }

    if (this.current && this.current.completeOnly == true) {
      this.complete(e, this.current);
      return;
    }

    if (this.isselectable()) {
      const showitemisopen = untracked(() => this.showitems());
      if (!showitemisopen) {
        this.openSelect();
        return;
      }

      if (this.current != null) {
        this.SetSelectedItem(this.current);
      }

      if (!this.ismultible()) {
        this.showitems.set(false);
      }
      this.onEnter.emit();
      return;
    }

    if (this.showitems() == false) {
      this.searchbyname();
      return;
    }

    if (this.current != null) {
      this.value.set(this.current.name ?? '');

      const re = this.entityreference();
      if (re) {
        re.set(this.current.id, this.current.name);
      }

      this.selected.set(this.current);
      this.onselect.emit(this.current);

      this.showitems.set(false);
      this.shadowValue.set(this.current.name ?? ''); this.shadowValueLogging("9: this.current.name");
      this.notifyOnChange();
    }
  }

  clearSelect(e: Event) {
    e.stopPropagation();
    this.selected.set(undefined);
    this.onselect.emit(undefined);
    this.showitems.set(false);

    const re = this.entityreference();

    if (re) {
      this.clearReference(e);
      return;
    }

    this.notifyOnChange();
  }

  clearReference(e: Event) {
    e.stopPropagation();
    const er = this.entityreference();
    if (er) {
      er.set(undefined, undefined);
      this.showitems.set(false);
      this.notifyOnChange();
    }
  }

  onesc(e: Event) {
    this.showitems.set(false);
  }

  onbackspace(e: Event) {
    const ms = untracked(() => this.multiselected());
    if (ms && ms.length > 0) {
      this.multiselected.set(ms.slice(0, -1));
      this.notifyOnChange();
      setTimeout(() => {
        if (this.overlayRef) {
          this.overlayRef.updatePosition();
        }
      }, 100);
    }
  }

  onClick() {
    this.click.emit();
  }

  onkeydown(e: Event) {
    const k = e as KeyboardEvent;
    if (this.validate() != null) {
      if (NAVIGATIONKEYS.indexOf(k.key) >= 0) {
        return;
      }

      if (k.ctrlKey) {
        if (CTRL_KEYS.indexOf(k.key) >= 0) {
          return;
        }
      }

      if (this.validate() == 'number') {
        if (NUMBERS.indexOf(k.key) < 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      }

      if (this.validate() == 'decimal') {
        if (DECIMALS.indexOf(k.key) < 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }
  }

  select(e: Event, v: ISelectable) {
    e.stopImmediatePropagation();
    e.stopPropagation();

    if (this.isselectable()) {
      this.SetSelectedItem(v);
      return;
    }

    if (v.expandable == true && !this.isexpanded(v)) {
      this.expanding = true;
      this.expand(e, v);
      return;
    }

    if (v.completeOnly == true) {
      this.expanding = true;
      this.complete(e, v);
      return;
    }

    this.value.set(v.name ?? '');

    const re = this.entityreference();
    if (re) {
      re.set(v.id, v.name);
    }

    this.selected.set(v);
    this.onselect.emit(v);
    this.notifyOnChange();
  }

  private SetSelectedItem(v: ISelectable | undefined) {
    if (this.ismultible()) {
      if (v != undefined) {
        try {
          const issel = this.isSelected(v);
          if (v == this.selectall) {
            const allSelected = untracked(() => this.allIsSelected());

            if (allSelected) {
              this.multiselected.set([]);
            } else {
              this.multiselected.set([...this.selectable()!])
            }
            return;
          }
          if (issel) {
            const next = this.multiselected()!.filter(r => r.id != v.id);
            this.multiselected.set(next);
            this.notifyOnChange();
          } else {
            const next = [...this.multiselected()!, v];
            this.multiselected.set(next);
          }
          this.current = v;
          this.currentindex.set(this.itemlist()!.indexOf(v));
          return;
        } finally {
          this.syncToMultiOptionSetValue();
          this.notifyOnChange();
          this.autoRefocus();
          setTimeout(() => {
            if (this.overlayRef) {
              this.overlayRef.updatePosition();
            }
          }, 100);
        }
      }
      return;
    } else {
      const os = this.optionsetvalue();
      const re = this.entityreference();
      if (v == undefined || v == this.setdefaultitem) {
        this.selected.set(undefined);
        if (os) {
          os.set(undefined, undefined);
        }
        this.shadowValue.set(this.setdefaultitem.name ?? ''); this.shadowValueLogging("10: this.setdefaultitem.name");
      } else {
        this.selected.set(v);
        if (os) {
          os.set(Number(v.id), v.name);
        }
        if (re) {
          re.set(v.id, v.name ?? '');
        }
        this.shadowValue.set(v.name ?? ''); this.shadowValueLogging("11: v.name");
      }
      this.current = v;
      if (v) {
        const sels = untracked(() => this.itemlist())!;
        this.currentindex.set(sels.indexOf(v));
      } else {
        this.currentindex.set(-1);
      }

      this.onselect.emit(v);
      this.notifyOnChange();
    }
  }

  private syncToMultiOptionSetValue() {
    const multi = untracked(() => this.multioptionsetvalue());
    if (multi) {
      const multiValues = untracked(() => multi.values());
      const newValues = untracked(() => this.multiselected()) ?? [];
      const multiIds = multiValues.map(r => untracked(() => r.value$() ?? -1).toString());
      const newIds = newValues?.map(r => r.id);

      if (multiIds.length != newIds?.length || !multiIds.every(m => newIds.includes(m))) {
        const next = newValues.map(n => createOptionSetValue(Number(n.id), n.name ?? '')).sort((a, b) => a.name.localeCompare(b.name));
        multi.values.set(next);
      }
    }
  }

  private next(e: number) {
    if (!this.showitems()) {
      return;
    }

    const items = this.itemlist();
    if (items.length > 0) {
      this.currentindex.set(this.currentindex() + e);
      if (this.currentindex() >= items.length) {
        this.currentindex.set(0);
      }

      if (this.currentindex() == -1) {
        this.currentindex.set(items.length - 1);
      }

      if (this.currentindex() == -2) {
        this.currentindex.set(items.length - 1);
      }
      this.current = items[this.currentindex()]
    }
    this.ensureCurrentVisible();
  }

  private ensureCurrentVisible(): void {

    if (this.current != undefined) {
      const index = this.itemlist().indexOf(this.current);
      if (index < 0) {
        return;
      }

      this.options.get(index)?.nativeElement.scrollIntoView({
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }

  focusMe(e?: Event, clicked = true) {
    e?.stopPropagation();

    if (!this.disabled() && this.searchElement != null) {
      this.searchElement.nativeElement.focus();
    }

    if (!this.disabled() && this.textareaElement != null) {
      this.textareaElement.nativeElement.focus();
    }

    if (!this.disabled() && this.datefieldElement != null) {
      this.datefieldElement.nativeElement.focus();
    }

    if (!this.disabled() && this.ismultible()) {
      const si = untracked(() => this.showitems());
      if (si && clicked) {
        this.showitems.set(false);
      } else {
        this.showitems.set(true);
      }
    }

    if (this.blurThead) {
      clearTimeout(this.blurThead);
    }


    if (clicked) {
      this.click.emit();
    }
  }

  toolClicked(e: Event) {
    e.stopPropagation();
    this.toolClick.emit();
  }

  private searchbyname(ommitcm?: boolean) {
    if (this.searchthread != null) {
      clearTimeout(this.searchthread);
    }

    this.searchthread = setTimeout(() => {
      this.dosearchbyname();
    }, 600)
  }

  isSelected(s: ISelectable): boolean {
    const mus = this.multiselected()!;
    return mus.find(m => m.id == s.id) != undefined;
  }

  private async dosearchbyname(ommitcm?: boolean) {
    const ap = this.autocomplete();
    if (ap) {
      await ap.search(this.shadowValue());
      this.currentindex.set(-1);
      this.current = undefined;
      this.showitems.set(true);
    }

    if (!ap && ommitcm != true) {
      this.notifyOnChange();
    }
  }

  private notifyOnChange() {
    this.changeScope?.notifyChanged();
    this.releaseOnChanged();
  }

  private releaseThread?: number;
  private releaseOnChanged() {
    if (this.releaseThread) {
      clearTimeout(this.releaseThread);
    }

    const mSec = this.release();
    if (mSec && mSec > 0) {
      this.releaseThread = setTimeout(() => {
        this.released.emit();
      }, mSec);
    }
  }

  private notifyIfNeeded(_i: string | number | Date | boolean | null | undefined) {
    const _v = untracked(() => this.value());

    if ((_v == undefined || _v == null) && (_i == undefined || _i == null)) {
      return;
    }

    if (_v != _i) {
      this.notifyOnChange();
      this._initialValue.set(_v);
    }
  }

  private handleNumber() {
    const _i = untracked(() => this._initialValue());

    let sv = this.shadowValue();
    if (sv == '') {
      this.value.set(null);
      this.notifyIfNeeded(_i);
    } else {
      const next = sv.replaceAll('.', '').replace(',', '.');
      switch (this.validate()) {
        case 'number': {
          this.value.set(Number(next));

          break;
        }
        case 'decimal': {
          this.value.set(Number(next));
          break;
        }
        case 'email': {
          break;
        }
        default:
          this.value.set(sv);
      }

      if (this.type() == 'number' && this.validate() == 'decimal') {
        var spl = next.split('.');
        if (spl.length <= 1) {
          this.decimalsUsed.emit(0);
        } else {
          this.decimalsUsed.emit(spl[1].length);
        }
      }
      this.notifyIfNeeded(_i);
    }
  }

  private expandedItems = new Map<ISelectable, ISelectable[]>();
  private expanding = false;

  async expand(ev: Event, e: ISelectable) {
    this.expanding = true;
    ev.stopImmediatePropagation();

    if (this.expandedItems.get(e)) {
      return;
    }

    if (e.expand) {
      const children = await e.expand();
      if (!children || children.length == 0) {
        e.expandable = false;
        return;
      }

      const nextlist = [] as ISelectable[];

      for (const n of this.itemlist()) {
        nextlist.push(n);
        if (n == e) {
          children.forEach(c => nextlist.push(c));
        }
      }
      this.expandedItems.set(e, children);

      this.itemlist.set(nextlist);
    }
  }

  async complete(ev: Event, e: ISelectable) {
    ev.stopImmediatePropagation();
    this.shadowValue.set(e.name ?? ''); this.shadowValueLogging("12: e.name");
    this.onValueChanged();
    this.setfocus.set(true);
  }

  isexpanded(e: ISelectable): boolean {
    return this.expandedItems.get(e) != undefined;
  }
  expandedvalues(e: ISelectable): ISelectable[] | null {
    return this.expandedItems.get(e) ?? null;
  }

  removeMultiSelected(e: Event, v: ISelectable) {
    e.stopPropagation();
    const nextMS = this.multiselected()!.filter(r => r.id != v.id);
    this.multiselected.set(nextMS);
    this.syncToMultiOptionSetValue();
    this.notifyOnChange();
  }

  doUploadFiles(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const max = this.maxFileSize();
      var toLarge = '';
      if (max > 0) {
        const fileMax = max * 1024 * 1024;
        for (var i = 0; i < input.files.length; i++) {
          const fi = input.files[i];
          if (fi.size > fileMax) {
            toLarge += ` ${fi.name}`;
          }
        }
      }
      if (toLarge.length > 0) {
        alert(`At least one file is above max size of ${ max }MB: ${ toLarge }`);
        input.value = '';
        return;
      }

      this.uploadFiles.emit(input.files);
    }
  }

  private setNumberValueString() {
    const _v = untracked(() => this.value());

    if (this.nullable() && (_v == undefined || _v == null || _v == '')) {
      this.shadowValue.set(''); this.shadowValueLogging("13: just ''");
      return;
    }

    const v = Number(_v);
    let decimals = this.decimals();

    if (decimals == undefined && this.validate() == 'number') {
      decimals = 0;
    }

    if (decimals != undefined) {
      this.shadowValue.set(nFormater.format(v, decimals)); this.shadowValueLogging("14: nFormat");
    } else {
      this.shadowValue.set(nFormater.flex(v)); this.shadowValueLogging("15: flex");
    }
  }

  private showAutocompleteSuggestions(): void {
    if (!this.overlayRef && this.searchElement) {

      const positionStrategy = this.overlay
        .position()
        .flexibleConnectedTo(this.searchElement.nativeElement)
        .withPositions([
          {
            originX: 'start',
            originY: 'bottom',
            overlayX: 'start',
            overlayY: 'top'
          }
        ]);

      this.overlayRef = this.overlay.create({
        positionStrategy,
        width: this.searchElement.nativeElement.offsetWidth,
        maxHeight: '200px',
        scrollStrategy: this.overlay.scrollStrategies.reposition()
      });
    }

    if (this.searchElement && this.overlayRef && !this.overlayRef.hasAttached()) {
      const portal = new TemplatePortal(
        this.suggestionsTemplate,
        this.viewContainerRef
      );
      this.overlayRef.attach(portal);

      this.overlayRef.updateSize({
        width: this.searchElement.nativeElement.getBoundingClientRect().width
      });

      const autocomplete = this.overlayRef.overlayElement
        .querySelector('.autocomplete') as HTMLElement;

      if (autocomplete) {
        autocomplete.style.width =
          `${this.searchElement.nativeElement.offsetWidth}px`;
      }
      this.observeInputResize();
    }
  }



  private hideAutocompleteSuggestions(): void {
    this.overlayRef?.detach();
  }

  private resizeObserver?: ResizeObserver;


  private observeInputResize() {
    this.resizeObserver = new ResizeObserver(() => {
      const w = this.searchElement?.nativeElement.getBoundingClientRect().width;
      if (this.overlayRef?.hasAttached()) {
        this.overlayRef.updateSize({
          width: w
        });
        this.overlayRef.updatePosition();
      }
    });

    if (this.searchElement) {
      this.resizeObserver.observe(this.searchElement.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.overlayRef?.detach();
    this.overlayRef?.dispose();
  }

  private shadowValueLogging(source: string) {
    if (this.shadowValueLog()) {
      console.log(source, untracked(() => this.shadowValue()));
    }
  }
}
