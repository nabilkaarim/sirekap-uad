import { useQuery } from "@tanstack/react-query"

import { RepositoriesService, SimilarityChecksService } from "@/client"

export function useStudyProgramSuggestions() {
  const { data: checks } = useQuery({
    queryKey: ["similarity-checks", "study-programs"],
    queryFn: async () =>
      (
        await SimilarityChecksService.readSimilarityChecks({
          query: { skip: 0, limit: 1000 },
        })
      ).data,
  })

  const { data: repositories } = useQuery({
    queryKey: ["repositories", "study-programs"],
    queryFn: async () =>
      (
        await RepositoriesService.readRepositories({
          query: { skip: 0, limit: 1000 },
        })
      ).data,
  })

  const studyPrograms = Array.from(
    new Set([
      ...(checks?.data ?? []).map((check) => check.study_program),
      ...(repositories?.data ?? []).map((entry) => entry.study_program),
    ]),
  ).sort((a, b) => a.localeCompare(b))

  return { studyPrograms }
}
