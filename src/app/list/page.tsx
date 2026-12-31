import { supabase } from "@utils/supabaseClient";
import { toPublicThing } from "@utils/publicThing";
import { PageLayout } from "@components/PageLayout";
import { List } from "@components/List";
import { Metadata } from "next";

export const revalidate = 0;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ typeOfName: string }>;
}): Promise<Metadata> {
  const { typeOfName } = await searchParams;
  const title = `${typeOfName} Names`;
  return {
    title,
    description: `Browse invented ${typeOfName?.toLowerCase()} names submitted to Names of Things.`,
  };
}

const namedTypes = ["Band", "Album", "Song", "Podcast", "Horse"];

async function getData(typeOfName: string) {
  const isOther = typeOfName === "Other" || typeOfName === "other";

  let specificThingsQuery = supabase
    .from("things")
    .select("*")
    .order("created_at", { ascending: false });

  specificThingsQuery = isOther
    ? specificThingsQuery.not(
        "type_of_name",
        "in",
        `(${namedTypes.join(",")})`
      )
    : specificThingsQuery.eq("type_of_name", typeOfName);

  const [{ data: genres }, { data: things }, { data: specificThings }] =
    await Promise.all([
      supabase.from("genres").select("id, title").order("title"),
      supabase
        .from("things")
        .select("title")
        .order("created_at", { ascending: false }),
      specificThingsQuery,
    ]);

  return {
    genres: genres ?? [],
    allThings: (things ?? []).map((thing) => thing.title),
    specificThings: (specificThings ?? []).map(toPublicThing),
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    typeOfName: string;
  }>;
}) {
  const { typeOfName } = await searchParams;
  const props = await getData(typeOfName);

  return (
    <PageLayout allThings={props.allThings}>
      <div className="w-full max-w-[800px] mx-auto px-5 sm:px-10">
        <h1 className="text-lg leading-relaxed mt-16 mb-8">
          {typeOfName} Names
        </h1>
        <List items={props.specificThings} withUser />
      </div>
    </PageLayout>
  );
}
