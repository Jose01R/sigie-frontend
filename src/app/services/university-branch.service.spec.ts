import { TestBed } from '@angular/core/testing';
import { UniversityBranchService } from './university-branch.service';

describe('UniversityBranchService', () => {
  let service: UniversityBranchService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UniversityBranchService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
