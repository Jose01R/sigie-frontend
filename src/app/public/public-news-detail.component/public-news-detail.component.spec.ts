import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { PublicNewsDetailComponent } from './public-news-detail.component';

describe('PublicNewsDetailComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicNewsDetailComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('deberia crear el detalle publico', () => {
    const fixture = TestBed.createComponent(PublicNewsDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
