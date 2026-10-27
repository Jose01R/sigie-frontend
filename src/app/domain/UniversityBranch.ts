export class UniversityBranch {
  universityBranchId?: number;
  name: string;

  constructor(name: string, universityBranchId?: number) {
    this.name = name;
    this.universityBranchId = universityBranchId;
  }
}