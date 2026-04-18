import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, Search } from "lucide-react";

interface DiscussionPost {
  id: number;
  title: string;
  body: string;
  author_name: string;
  role: string;
  subject: string;
  upvotes: number;
  created_at: string;
  userHasVoted: boolean;
}

interface DiscussionHubProps {
  currentUser: {
    id: number;
    role: "student" | "admin";
    loginId: string;
    fullName?: string;
    mobile?: string;
    branch?: string;
    year?: number;
    semester?: number;
  } | null;
}

const subjects = ["All", "DSA", "DBMS", "CN", "SE", "ML", "OS"];

const DiscussionHub = ({ currentUser }: DiscussionHubProps) => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [activeSubject, setActiveSubject] = useState("All");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newSubject, setNewSubject] = useState("DSA");

  // Query for fetching discussion threads
  const { data: threadsData, isLoading: threadsLoading, refetch: refetchThreads } = useQuery({
    queryKey: ["discussionThreads", currentUser?.loginId],
    queryFn: async (): Promise<DiscussionPost[]> => {
      const url = new URL("/api/discussion", window.location.origin);
      if (currentUser?.loginId) {
        url.searchParams.append("loginId", currentUser.loginId);
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch discussions");
      const data = await response.json();
      return data.discussions || [];
    },
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchOnWindowFocus: true, // Refresh when window regains focus
  });

  // Mutation for creating new thread
  const createThreadMutation = useMutation({
    mutationFn: async (threadData: {
      loginId: string;
      fullName: string;
      role: string;
      title: string;
      body: string;
      subject: string;
    }) => {
      const response = await fetch("/api/discussion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(threadData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create thread");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch threads
      queryClient.invalidateQueries({ queryKey: ["discussionThreads"] });
      // Reset form
      setNewTitle("");
      setNewBody("");
      setNewSubject("DSA");
    },
    onError: (error) => {
      alert(`Error: ${error instanceof Error ? error.message : "Failed to create thread"}`);
    },
  });

  // Mutation for voting on threads
  const voteMutation = useMutation({
    mutationFn: async (voteData: { postId: number; loginId: string }) => {
      const response = await fetch(`/api/discussion/${voteData.postId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId: voteData.loginId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to vote");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch threads to update vote counts
      queryClient.invalidateQueries({ queryKey: ["discussionThreads"] });
    },
    onError: (error) => {
      alert(`Error: ${error instanceof Error ? error.message : "Failed to vote"}`);
    },
  });

  const handleCreateThread = async () => {
    if (!newTitle.trim() || !newBody.trim()) {
      alert("Please fill in all fields");
      return;
    }

    if (!currentUser) {
      alert("Please log in first");
      return;
    }

    createThreadMutation.mutate({
      loginId: currentUser.loginId,
      fullName: currentUser.fullName || "Anonymous",
      role: currentUser.role,
      title: newTitle,
      body: newBody,
      subject: newSubject,
    });
  };

  const handleVote = async (postId: number) => {
    if (!currentUser) {
      alert("Please log in to vote");
      return;
    }

    voteMutation.mutate({ postId, loginId: currentUser.loginId });
  };

  // Filter threads based on search and subject
  const filteredThreads = threadsData?.filter((thread) => {
    const matchesSearch =
      thread.title.toLowerCase().includes(search.toLowerCase()) ||
      thread.body.toLowerCase().includes(search.toLowerCase()) ||
      thread.author_name.toLowerCase().includes(search.toLowerCase());
    const matchesSubject = activeSubject === "All" || thread.subject === activeSubject;
    return matchesSearch && matchesSubject;
  }) || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Discussion Hub
          </h1>
          <p className="text-slate-600">
            Connect with peers and discuss academic topics
          </p>
        </div>

        {/* Create Thread Section */}
        {currentUser && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8 border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Start a Discussion
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-slate-700 font-medium">Subject</Label>
                <div className="flex gap-2 flex-wrap mt-2">
                  {subjects.filter((s) => s !== "All").map((subject) => (
                    <Badge
                      key={subject}
                      variant={newSubject === subject ? "default" : "outline"}
                      className="cursor-pointer px-3 py-1"
                      onClick={() => setNewSubject(subject)}
                    >
                      {subject}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-slate-700 font-medium">Title</Label>
                <Input
                  placeholder="What's your question?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-slate-700 font-medium">Details</Label>
                <Textarea
                  placeholder="Provide details about your question..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="mt-2 min-h-24"
                />
              </div>

              <Button
                onClick={handleCreateThread}
                disabled={createThreadMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {createThreadMutation.isPending ? "Creating..." : "Post Discussion"}
              </Button>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search discussions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {subjects.map((subject) => (
              <Badge
                key={subject}
                variant={activeSubject === subject ? "default" : "outline"}
                className="cursor-pointer px-3 py-1"
                onClick={() => setActiveSubject(subject)}
              >
                {subject}
              </Badge>
            ))}
          </div>
        </div>

        {/* Threads List */}
        <div className="space-y-4">
          {threadsLoading ? (
            <div className="text-center py-8">Loading discussions...</div>
          ) : filteredThreads.length > 0 ? (
            filteredThreads.map((thread) => (
              <div
                key={thread.id}
                className="bg-white rounded-lg shadow-sm p-6 border border-slate-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {thread.title}
                    </h3>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {thread.subject}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        by {thread.author_name} ({thread.role})
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(thread.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {expandedId === thread.id && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-slate-700 whitespace-pre-wrap">
                      {thread.body}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center gap-4">
                  <button
                    onClick={() => setExpandedId(expandedId === thread.id ? null : thread.id)}
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    {expandedId === thread.id ? "Collapse" : "Expand"}
                  </button>

                  <button
                    onClick={() => handleVote(thread.id)}
                    disabled={voteMutation.isPending}
                    className={`flex items-center gap-2 px-3 py-1 rounded transition-colors ${
                      thread.userHasVoted
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-sm font-medium">{thread.upvotes}</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-500">
                {threadsData && threadsData.length === 0
                  ? "No discussions yet. Start one!"
                  : "No discussions match your filters."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscussionHub;
