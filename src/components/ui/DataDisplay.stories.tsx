import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import { Avatar, AvatarFallback } from "./avatar";
import { Badge } from "./badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Progress } from "./progress";
import { Separator } from "./separator";
import { Skeleton } from "./skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const ROWS = [
  { branch: "Riyadh — الرياض", cameras: 24, status: "Online" },
  { branch: "Jeddah — جدة", cameras: 18, status: "Degraded" },
  { branch: "Dammam — الدمام", cameras: 9, status: "Online" },
];

function DataDisplay() {
  return (
    <div className="grid max-w-4xl gap-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {["Visitors / الزوار", "Tickets / التذاكر", "Calls / المكالمات"].map((title, i) => (
          <Card key={title}>
            <CardHeader>
              <CardDescription>{title}</CardDescription>
              <CardTitle className="text-3xl">{[1284, 312, 97][i]}</CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={[72, 45, 20][i]} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Alert>
        <AlertCircle className="size-4" />
        <AlertTitle>Heads up / تنبيه</AlertTitle>
        <AlertDescription>The icon sits at the inline start in both directions.</AlertDescription>
      </Alert>

      <Tabs defaultValue="table">
        <TabsList>
          <TabsTrigger value="table">Table</TabsTrigger>
          <TabsTrigger value="loading">Loading</TabsTrigger>
        </TabsList>
        <TabsContent value="table">
          <Table>
            <TableCaption>Branches</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Branch</TableHead>
                <TableHead>Cameras</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((r) => (
                <TableRow key={r.branch}>
                  <TableCell className="font-medium">{r.branch}</TableCell>
                  <TableCell>{r.cameras}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "Online" ? "secondary" : "destructive"}>{r.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
        <TabsContent value="loading" className="space-y-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </TabsContent>
      </Tabs>

      <Separator />

      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>AA</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">Ahmed Ashraf</p>
          <p className="text-muted-foreground text-sm">Admin</p>
        </div>
      </div>

      <Accordion type="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>What is Rgeeb? / ما هو رقيب؟</AccordionTrigger>
          <AccordionContent>AI-powered operations platform.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Second question</AccordionTrigger>
          <AccordionContent>Answer.</AccordionContent>
        </AccordionItem>
      </Accordion>

      <Collapsible>
        <CollapsibleTrigger className="text-primary text-sm underline">Toggle details</CollapsibleTrigger>
        <CollapsibleContent className="text-muted-foreground pt-2 text-sm">Hidden details.</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

const meta: Meta<typeof DataDisplay> = { title: "Components/Data display", component: DataDisplay };
export default meta;

export const All: StoryObj<typeof DataDisplay> = {};
