import HeroSection from "../HeroSection";
import heroImage1 from "@assets/generated_images/Workspace_desk_setup_photo_baf6e1fa.png";
import heroImage2 from "@assets/generated_images/Professional_working_at_desk_a97a4290.png";
import heroImage3 from "@assets/generated_images/Tech_workspace_with_monitors_1ce7cb8a.png";

export default function HeroSectionExample() {
  return (
    <HeroSection
      name="Mohit Sharma"
      intro="Full-stack developer and designer passionate about creating beautiful, functional web experiences that solve real problems."
      images={[
        { url: heroImage1, alt: "Workspace" },
        { url: heroImage2, alt: "Working" },
        { url: heroImage3, alt: "Tech setup" },
      ]}
      email="mohit@example.com"
      github="https://github.com/mohit"
      linkedin="https://linkedin.com/in/mohit"
      onDownloadResume={() => console.log("Download resume triggered")}
    />
  );
}
