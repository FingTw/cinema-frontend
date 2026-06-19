import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CinemaButton } from './cinema-button';

describe('CinemaButton', () => {
  let component: CinemaButton;
  let fixture: ComponentFixture<CinemaButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CinemaButton]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CinemaButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
