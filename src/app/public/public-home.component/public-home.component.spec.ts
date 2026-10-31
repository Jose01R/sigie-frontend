import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { PublicHomeComponent } from './public-home.component';

describe('PublicHomeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicHomeComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('deberia crear la portada publica', () => {
    const fixture = TestBed.createComponent(PublicHomeComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
