"use client";

import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { createClient } from "@/utils/supabase-browser";

const supabase = createClient();

export default function TodayTasks() {
  const fetchTasks = async () => {
    const start = new Date();
    const end = new Date();
    end.setHours(23, 59, 59);

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .gte("due_at", start.toISOString())
      .lte("due_at", end.toISOString());

    if (error) throw error;
    return data;
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["tasksToday"],
    queryFn: fetchTasks,
  });

  const mutation = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "complete" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => refetch(),
  });

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading tasks</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">Tasks Due Today</h1>

      <table className="border w-full">
        <thead>
          <tr className="border">
            <th>Title</th>
            <th>Application</th>
            <th>Due</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {data?.map((task) => (
            <tr key={task.id} className="border">
              <td>{task.title}</td>
              <td>{task.related_id}</td>
              <td>{task.due_at}</td>
              <td>{task.status}</td>
              <td>
                <button
                  onClick={() => mutation.mutate(task.id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                >
                  Mark Complete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
