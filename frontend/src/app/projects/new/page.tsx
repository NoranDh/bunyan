import { NewProjectForm } from "@/components/new-project/new-project-form";
import { PageTitle } from "@/components/shell/page-title";
import { ProjectShell } from "@/components/shell/project-shell";
import { newProject } from "@/lib/data";

export default function NewProjectPage() {
  return (
    <ProjectShell current="new-project" projectName={newProject.name}>
      <PageTitle
        title={`Set up ${newProject.name}.`}
        subtitle="Add the house details and documents. Bunyan builds the estimate, materials and schedule from them."
      />
      <NewProjectForm projectName={newProject.name} />
    </ProjectShell>
  );
}
