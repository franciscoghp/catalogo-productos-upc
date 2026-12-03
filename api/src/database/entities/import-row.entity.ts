import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Product } from './product.entity';

/** Copia fiel de cada fila del CSV: ningún dato original se pierde. */
@Entity('import_rows')
// occurrence distingue dos líneas idénticas dentro del mismo archivo
@Unique('uq_import_rows_hash_occurrence', ['rowHash', 'occurrence'])
export class ImportRow {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'row_hash', type: 'char', length: 64 })
  rowHash: string;

  @Column({ type: 'integer' })
  occurrence: number;

  @Column({ name: 'line_number', type: 'integer' })
  lineNumber: number;

  @Column({ name: 'raw_line', type: 'text' })
  rawLine: string;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  observations: string[];

  @Column({ name: 'product_id', type: 'integer', nullable: true })
  productId: number | null;

  @ManyToOne(() => Product, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'product_id' })
  product: Product | null;
}
