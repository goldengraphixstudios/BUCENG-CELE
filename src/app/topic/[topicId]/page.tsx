import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopicClient from "@/components/TopicClient";
import { getLibraryData, getTopicById } from "@/lib/library";

interface TopicPageProps {
  params: Promise<{ topicId: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const data = getLibraryData();
  return data.topics.map((topic) => ({ topicId: topic.topicId }));
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { topicId } = await params;
  const topic = getTopicById(topicId);
  if (!topic) {
    return { title: "Topic not found" };
  }
  return {
    title: topic.topicTitle,
    description: `${topic.field} review topic with ${topic.questions.length} questions and on-demand solutions.`,
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { topicId } = await params;
  const topic = getTopicById(topicId);

  if (!topic) {
    notFound();
  }

  return <TopicClient topic={topic} />;
}
