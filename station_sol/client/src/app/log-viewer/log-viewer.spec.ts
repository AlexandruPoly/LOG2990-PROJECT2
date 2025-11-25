import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogViewerComponent } from './log-viewer';
import { By } from '@angular/platform-browser';
import type { LogMessage } from '@app/models/log.model';

const sampleLogs: LogMessage[] = [
  { timestamp: '2025-01-01T10:00:00Z', level: 'info', node: 'r1', message: 'hello' },
  { timestamp: '2025-01-01T10:00:01Z', level: 'warn', node: 'r2', message: 'warned' },
  { timestamp: '2025-01-01T10:00:02Z', level: 'error', node: '', message: 'oops' },
];

describe('LogViewerComponent', () => {
  let component: LogViewerComponent;
  let fixture: ComponentFixture<LogViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LogViewerComponent] }).compileComponents();
    fixture = TestBed.createComponent(LogViewerComponent);
    component = fixture.componentInstance;
  });

  it('renders plain string when logs is string', () => {
    component.logs = 'raw text log';
    component.showHeader = false;
    fixture.detectChanges();
    const pre = fixture.debugElement.query(By.css('.plain')).nativeElement as HTMLElement;
    expect(pre.textContent?.trim()).toBe('raw text log');
  });

  it('renders structured logs list when logs is array', () => {
    component.logs = sampleLogs;
    component.showHeader = false;
    fixture.detectChanges();
    const items = fixture.debugElement.queryAll(By.css('ul.structured li'));
    expect(items.length).toBe(3);
    const content = items[0].nativeElement.textContent as string;
    expect(content).toContain('[info');
    expect(content).toContain('[r1]');
    expect(content).toContain('hello');
  });

  it('respects maxItems by trimming from the start', () => {
    component.logs = sampleLogs;
    component.maxItems = 2;
    component.showHeader = false;
    fixture.detectChanges();
    const texts = fixture.debugElement
      .queryAll(By.css('ul.structured li'))
      .map((li) => li.nativeElement.textContent as string);
    expect(texts.length).toBe(2);
    expect(texts.join(' ')).toContain('warned');
    expect(texts.join(' ')).toContain('oops');

    expect(texts.join(' ')).not.toContain('hello');
  });

  it('hides timestamp when showTimestamp is false', () => {
    component.logs = sampleLogs;
    component.showTimestamp = false;
    component.showHeader = false;
    fixture.detectChanges();
    const content = fixture.debugElement.queryAll(By.css('ul.structured li pre'))[0].nativeElement
      .textContent as string;

    expect(content).toContain('[info');
    expect(content).not.toContain(':');
  });

  it('shows header and emits close when closable clicked', () => {
    component.logs = 'x';
    component.title = 'My Logs';
    component.showHeader = true;
    component.closable = true;
    const closedSpy = jasmine.createSpy('closed');
    component.closed.subscribe(closedSpy);
    fixture.detectChanges();

    const headerTitle = fixture.debugElement.query(By.css('.header .title span'))
      .nativeElement as HTMLElement;
    expect(headerTitle.textContent?.trim()).toBe('My Logs');

    const closeBtn = fixture.debugElement.query(By.css('.header button'));
    closeBtn.triggerEventHandler('click');
    expect(closedSpy).toHaveBeenCalled();
  });

  it('applies theme class for light mode', () => {
    component.logs = [] as LogMessage[];
    component.theme = 'light';
    component.showHeader = false;
    fixture.detectChanges();
    const root = fixture.debugElement.query(By.css('.log-viewer')).nativeElement as HTMLElement;
    expect(root.classList.contains('light')).toBeTrue();
  });
});
