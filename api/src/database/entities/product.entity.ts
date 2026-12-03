import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Subcategory } from './subcategory.entity';

@Entity('products')
@Unique('uq_products_upc_code', ['upcCode'])
@Check('ck_products_upc_code', '"upc_code" BETWEEN 0 AND 999999999999')
export class Product {
  /** Coincide con el Id del CSV, salvo cuando ese Id venía repetido. */
  @PrimaryGeneratedColumn()
  id: number;

  /** Id tal como llegó en el CSV; null en productos creados desde la app. */
  @Column({ name: 'source_id', type: 'integer', nullable: true })
  sourceId: number | null;

  /**
   * Entero de 64 bits: 12 dígitos no caben en 32 bits. El driver lo entrega
   * como string. Es null solo en filas del CSV sin un UPC utilizable.
   */
  @Column({ name: 'upc_code', type: 'bigint', nullable: true })
  upcCode: string | null;

  @Column({ name: 'upc_description', type: 'varchar', length: 255 })
  upcDescription: string;

  @Column({ name: 'category_code', type: 'varchar', length: 10 })
  categoryCode: string;

  @Column({ name: 'subcategory_code', type: 'varchar', length: 20 })
  subCategoryCode: string;

  /**
   * Llave foránea compuesta: la base rechaza una subcategoría que no
   * pertenezca a la categoría del producto.
   */
  @ManyToOne(() => Subcategory, (subcategory) => subcategory.products, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn([
    {
      name: 'category_code',
      referencedColumnName: 'categoryCode',
      foreignKeyConstraintName: 'fk_products_subcategory',
    },
    { name: 'subcategory_code', referencedColumnName: 'code' },
  ])
  subcategory: Subcategory;

  @Column({ name: 'date_added', type: 'timestamptz', nullable: true })
  dateAdded: Date | null;

  @Column({ name: 'updated_date', type: 'timestamptz', nullable: true })
  updatedDate: Date | null;

  @Column({ name: 'added_by', type: 'varchar', length: 150 })
  addedBy: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 150 })
  modifiedBy: string;

  /** Problemas detectados en la carga; vacío significa que no hay nada que revisar. */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  observations: string[];
}
