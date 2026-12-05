export interface PrizmLanguageQueryBuilder {
  moveNode?: string;
  removeNode?: string;
  addNode?: string;
  and: string;
  or: string;
  addNestedExpression: string;
  addCondition: string;
  exclude: string;
}
