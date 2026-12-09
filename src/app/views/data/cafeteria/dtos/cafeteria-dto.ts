export class CafeteriaDto 
{
  id: number;
  name: string;
  code: string;
  purchaseOrderCorelative: number;
  specialServicesCorelative: number;
  officeRequisitionCorelative: number;
  usesElectronicInvoice: boolean;
  isActive: boolean;
  customers: CustomerCafeteriaDto[];

  constructor() {
    this.customers = [];
    this.usesElectronicInvoice = false;
  }
}

export class CustomerCafeteriaDto
{
  id: number;
  customerId: number;
  customer: string;
  cafeteriaId: number;
}
