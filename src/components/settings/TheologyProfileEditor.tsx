import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_THEOLOGY_CONTEXT } from "@/lib/theology-context";

interface TheologyProfile {
  id?: string;
  denominational_tradition: string;
  core_beliefs: string;
  pastoral_care_philosophy: string;
  leadership_philosophy: string;
  preaching_emphasis: string;
  church_mission_vision: string;
  key_frameworks: string;
  pastoral_instincts: string;
  compiled_context: string;
}

const EMPTY_PROFILE: TheologyProfile = {
  denominational_tradition: "",
  core_beliefs: "",
  pastoral_care_philosophy: "",
  leadership_philosophy: "",
  preaching_emphasis: "",
  church_mission_vision: "",
  key_frameworks: "",
  pastoral_instincts: "",
  compiled_context: "",
};

const SECTIONS = [
  {
    key: "denominational_tradition" as const,
    label: "Denominational Tradition",
    description: "Your church tradition, theological heritage, and where you sit on the spectrum.",
    placeholder: "e.g., Foursquare pastor in the charismatic/Pentecostal tradition...",
  },
  {
    key: "core_beliefs" as const,
    label: "Core Beliefs & Convictions",
    description: "Your foundational theological convictions and the principles that shape everything.",
    placeholder: "e.g., Identity precedes activity. Grace-fueled obedience...",
  },
  {
    key: "pastoral_care_philosophy" as const,
    label: "Pastoral Care Philosophy",
    description: "How you approach hospital visits, grief support, crisis care, and counseling.",
    placeholder: "e.g., Presence-centered care. Show up. Less explaining, more being-with...",
  },
  {
    key: "leadership_philosophy" as const,
    label: "Leadership Philosophy",
    description: "How you lead, develop leaders, and think about organizational health.",
    placeholder: "e.g., Formation precedes function. Health precedes growth...",
  },
  {
    key: "preaching_emphasis" as const,
    label: "Preaching & Teaching Emphasis",
    description: "Your recurring themes, how you approach Scripture, and your teaching voice.",
    placeholder: "e.g., Identity in Christ, Kingdom as present reality, spiritual formation...",
  },
  {
    key: "church_mission_vision" as const,
    label: "Church Mission & Vision",
    description: "What your church exists to do and what you're building toward.",
    placeholder: "e.g., Belong > Transform > Cultivate. A church FOR the city...",
  },
  {
    key: "key_frameworks" as const,
    label: "Key Frameworks & Language",
    description: "Recurring phrases, frameworks, and shared vocabulary your church uses.",
    placeholder: "e.g., Wounds > Lies > Agreements > Strongholds, Four Ingredients of Healthy Community...",
  },
  {
    key: "pastoral_instincts" as const,
    label: "Pastoral Instincts",
    description: "The instincts you want the AI to reflect when giving advice or preparing summaries.",
    placeholder: "e.g., Always start with the person, not the problem. Lament is legitimate...",
  },
];

export function TheologyProfileEditor() {
  const [profile, setProfile] = useState<TheologyProfile>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [useCompiledOnly, setUseCompiledOnly] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const { data, error } = await supabase
        .from("theology_profiles")
        .select("*")
        .eq("is_active", true)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          id: data.id,
          denominational_tradition: data.denominational_tradition || "",
          core_beliefs: data.core_beliefs || "",
          pastoral_care_philosophy: data.pastoral_care_philosophy || "",
          leadership_philosophy: data.leadership_philosophy || "",
          preaching_emphasis: data.preaching_emphasis || "",
          church_mission_vision: data.church_mission_vision || "",
          key_frameworks: data.key_frameworks || "",
          pastoral_instincts: data.pastoral_instincts || "",
          compiled_context: data.compiled_context || "",
        });
        setUseCompiledOnly(!!data.compiled_context);
      }
    } catch (err) {
      console.error("Failed to load theology profile:", err);
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile() {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const payload = {
        user_id: user.id,
        ...profile,
        is_active: true,
      };

      let error;
      if (profile.id) {
        ({ error } = await supabase
          .from("theology_profiles")
          .update(payload)
          .eq("id", profile.id));
      } else {
        ({ error } = await supabase
          .from("theology_profiles")
          .insert(payload));
      }

      if (error) throw error;

      toast({
        title: "Theology profile saved",
        description: "Your AI context has been updated. Future visit prep summaries will reflect your theology.",
      });
    } catch (err) {
      console.error("Failed to save theology profile:", err);
      toast({
        title: "Error saving profile",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  function loadDefaults() {
    setProfile((prev) => ({
      ...prev,
      compiled_context: DEFAULT_THEOLOGY_CONTEXT,
    }));
    setUseCompiledOnly(true);
  }

  if (loading) {
    return <div className="text-muted-foreground">Loading theology profile...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Theology & Leadership Context</CardTitle>
          <CardDescription>
            This shapes how the AI prepares visit summaries, gives pastoral advice,
            and generates content. It will speak in your theological voice and use
            your frameworks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadDefaults}>
              Load Default Context (Jon Cobler)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUseCompiledOnly(!useCompiledOnly)}
            >
              {useCompiledOnly ? "Switch to Section Editor" : "Switch to Full Text Editor"}
            </Button>
          </div>

          {useCompiledOnly ? (
            <div className="space-y-2">
              <Label htmlFor="compiled_context">Full AI Context</Label>
              <Textarea
                id="compiled_context"
                value={profile.compiled_context}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, compiled_context: e.target.value }))
                }
                rows={20}
                placeholder="Paste your full theology and leadership philosophy context here..."
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                This is the raw text sent to the AI as system context. Edit directly or use the section editor for a guided approach.
              </p>
            </div>
          ) : (
            SECTIONS.map((section) => (
              <div key={section.key} className="space-y-2">
                <Label htmlFor={section.key}>{section.label}</Label>
                <p className="text-xs text-muted-foreground">{section.description}</p>
                <Textarea
                  id={section.key}
                  value={profile[section.key]}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, [section.key]: e.target.value }))
                  }
                  rows={4}
                  placeholder={section.placeholder}
                />
              </div>
            ))
          )}

          <Button onClick={saveProfile} disabled={saving}>
            {saving ? "Saving..." : "Save Theology Profile"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
