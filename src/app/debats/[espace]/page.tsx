import { notFound, permanentRedirect } from "next/navigation";
import { domainOfSpace, getSpace } from "@/lib/constants";

type Props = { params: Promise<{ espace: string }> };

/*
 * Les quatre anciens espaces sont regroupes dans trois domaines (V3).
 * L'ancienne adresse d'un espace renvoie vers la liste filtree du domaine.
 */
export default async function EspacePage({ params }: Props) {
  const { espace } = await params;
  const space = getSpace(espace);
  if (!space) notFound();

  permanentRedirect(`/debats?domaine=${domainOfSpace(space.value).value}#liste`);
}
