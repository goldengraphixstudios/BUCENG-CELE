import fs from "fs";
import path from "path";

export interface Question {
  questionId: string;
  questionText: string;
  questionLatex?: string;
  date?: string;
  media: string[];
  solutionText: string;
  solutionLatex?: string;
  solutionSteps: string[];
}

export interface Topic {
  topicId: string;
  topicTitle: string;
  field: string;
  date: string;
  questions: Question[];
}

export interface LibraryData {
  topics: Topic[];
}

const DATA_PATH = path.join(process.cwd(), "data", "bu-ce-library.json");

export function getLibraryData(): LibraryData {
  if (!fs.existsSync(DATA_PATH)) {
    return { topics: [] };
  }
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as LibraryData;
}

export function getTopicById(topicId: string): Topic | undefined {
  const data = getLibraryData();
  return data.topics.find((topic) => topic.topicId === topicId);
}

export function getQuestionById(
  topicId: string,
  questionId: string,
): { topic: Topic; question: Question } | undefined {
  const topic = getTopicById(topicId);
  if (!topic) return undefined;
  const question = topic.questions.find(
    (item) => item.questionId === questionId,
  );
  if (!question) return undefined;
  return { topic, question };
}
