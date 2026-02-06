"use client";

import { useState } from "react";
import QuestionCard from "@/components/QuestionCard";
import type { Question } from "@/lib/library";

interface QuestionPageClientProps {
  question: Question;
  topicId: string;
}

export default function QuestionPageClient({
  question,
  topicId,
}: QuestionPageClientProps) {
  const [open, setOpen] = useState(false);

  return (
    <QuestionCard
      question={question}
      topicId={topicId}
      linkTo={null}
      isOpen={open}
      onToggle={() => setOpen((prev) => !prev)}
    />
  );
}
