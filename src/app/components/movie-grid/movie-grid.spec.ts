import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovieGridComponent } from '@components/movie-grid/movie-grid';

describe('MovieGridComponent', () => {
  let component: MovieGridComponent;
  let fixture: ComponentFixture<MovieGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MovieGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
