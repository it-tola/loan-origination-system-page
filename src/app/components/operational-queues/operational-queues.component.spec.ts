import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperationalQueuesComponent } from './operational-queues.component';

describe('OperationalQueuesComponent', () => {
  let component: OperationalQueuesComponent;
  let fixture: ComponentFixture<OperationalQueuesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OperationalQueuesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OperationalQueuesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
