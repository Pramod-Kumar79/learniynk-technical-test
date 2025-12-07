// @ts-expect-error - Deno URL imports are valid at runtime
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
// @ts-expect-error - Deno URL imports are valid at runtime
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { application_id, task_type, due_at } = body;

    if (!["call", "email", "review"].includes(task_type))
      return new Response(JSON.stringify({ error: "Invalid task type" }), {
        status: 400,
      });

    const dueTime = new Date(due_at);
    if (isNaN(dueTime.getTime()) || dueTime <= new Date())
      return new Response(
        JSON.stringify({ error: "due_at must be in future" }),
        { status: 400 }
      );

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        related_id: application_id,
        type: task_type,
        due_at,
      })
      .select()
      .single();

    if (error) throw error;

    await supabase.realtime.broadcast("task.created", { task_id: data.id });

    return new Response(JSON.stringify({ success: true, task_id: data.id }), {
      status: 200,
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 400,
    });
  }
});
