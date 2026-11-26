import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "../ui/card";
import { UserPlus } from "lucide-react";
import { CandidateCTAButton } from "./candidatectabutton";
import { EmployerCTAButton } from "./employerctabutton";
export const CTASection = () => {
  return (
    <section className="flex flex-col md:flex-row  items-center md:justify-between gap-6 ">
      <Card className=" bg-secondary flex w-full  flex-col gap-4 md:max-w-lg lg:max-w-xl hover:bg-secondary-hover transition-colors shrink-2">
        <CardHeader className="flex-col w-full gap-4 ">
          <CardTitle className="bg-primary/90 w-fit p-3 flex flex-row justify-center items-center rounded-md">
            <UserPlus className="size-6 text-primary-foreground" />
          </CardTitle>
          <CardDescription className="text-secondary-foreground  text-xs md:text-mdfont-semibold">
            FOR TECH CANDIDATES
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-neutral mb-4">
          <h3 className=" font-semibold text-lg md:text-2xl">
            Ready for your next career leap?
          </h3>
          <p className="text-xs md:text-md">
            Create a verified profile in 2 minutes and let vetted engineering
            leaders and venture-backed founders apply directly to you.
          </p>
         <CandidateCTAButton/>
        </CardContent>
      </Card>

      <Card className=" bg-secondary flex w-full  flex-col gap-4 md:max-w-lg lg:max-w-xl hover:bg-secondary-hover transition-colors shrink-2">
        <CardHeader className="flex-col w-full gap-4 ">
          <CardTitle className="bg-tertiary w-fit p-3 flex flex-row justify-center items-center  rounded-md hover:bg-tertiary-hover transition-colors">
            <UserPlus className="size-6 text-tertiary-foreground " />
          </CardTitle>
          <CardDescription className="text-tertiary text-xs md:text-md font-semibold">
            FOR HIRING TEAMS
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-neutral mb-4">
          <h3 className=" font-semibold text-lg md:text-2xl">
            Hiring senior engineers & designers?
          </h3>
          <p className="text-xs md:text-md ">
            Reach 85,000+ vetted monthly tech visitors. List your role today and
            connect directly with qualified applicants who meet your salary
            parameters.
          </p>
          <EmployerCTAButton/>
        </CardContent>
      </Card>
    </section>
  );
};
