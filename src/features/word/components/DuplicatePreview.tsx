"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle, Search } from "lucide-react";
import { useState, useMemo } from "react";

interface DuplicateInfo {
  text: string;
  lines: number[];
  count: number;
}

type Props = {
  duplicates?: DuplicateInfo[];
};

export default function DuplicatePreview({ duplicates }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDuplicates = useMemo(() => {
    if (!duplicates || !searchQuery.trim()) return duplicates || [];
    
    const query = searchQuery.toLowerCase();
    return duplicates.filter(dup => 
      dup.text.toLowerCase().includes(query)
    );
  }, [duplicates, searchQuery]);

  if (!duplicates) return null;

  if (duplicates.length === 0) {
    return (
      <div className="w-full">
        <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100">
                  No Duplicates Found
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  All text lines in your document are unique.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-orange-500" />
          <h3 className="text-lg font-semibold">
            Found {duplicates.length} Duplicate{duplicates.length > 1 ? "s" : ""}
          </h3>
        </div>
        <Badge variant="secondary" className="text-sm">
          {duplicates.reduce((sum, d) => sum + d.count, 0)} total occurrences
        </Badge>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search duplicate text..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredDuplicates.length === 0 ? (
        <Card className="border-muted">
          <CardContent className="pt-6 pb-6">
            <p className="text-center text-sm text-muted-foreground">
              No duplicates found matching &ldquo;{searchQuery}&rdquo;
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {filteredDuplicates.map((dup, index) => (
          <Card key={index} className="border-orange-200 dark:border-orange-800">
            <CardContent className="pt-4 pb-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <Badge variant="outline" className="mb-2">
                      Duplicate #{index + 1}
                    </Badge>
                    <p className="text-sm font-mono bg-muted p-3 rounded-md break-words">
                      &ldquo;{dup.text}&rdquo;
                    </p>
                  </div>
                  <Badge className="bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100">
                    {dup.count}x
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-medium">Found at lines:</span>
                  <div className="flex flex-wrap gap-1">
                    {dup.lines.map((line, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {line}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}
    </div>
  );
}
