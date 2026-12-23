import { notFound } from 'next/navigation';
import { CircuitDetail } from './circuit-detail';
import circuits from '../../../data/circuits.json';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return circuits.map(circuit => ({ slug: circuit.id }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: circuits.find(circuit => circuit.id === slug)?.name ?? 'Sirkuit' };
}

export default async function CircuitPage({ params }: Props) {
  const { slug } = await params;
  const circuit = circuits.find(item => item.id === slug);
  if (!circuit) notFound();
  return <CircuitDetail circuit={circuit} />;
}
