import { Region } from "./Region";

export class Location {
  constructor(
    public readonly id: string,
    public name: string,
    public region: Region,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
