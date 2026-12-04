import React from "react";
import {
  Button,
  CloseIcon,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  HelpOutlinedIcon,
  IconButton,
  darkModePalette,
  lightModePalette
} from "@sistent/sistent";
import { USER_GUIDE_CONTENT } from "./userGuideContent";
import {
  CalloutBox,
  CodeBlock,
  GuideHeader,
  GuideHeaderTitleGroup,
  GuideLink,
  GuideList,
  GuideOrderedList,
  GuideParagraph,
  GuideSection,
  GuideSubtitle,
  GuideTitle,
  KeyCap,
  SectionHeading,
  ShortcutDesc,
  ShortcutKeys,
  ShortcutRow,
  ShortcutTable,
  SubHeading
} from "./UserGuide.styles";

const DIALOG_TITLE_ID = "shape-builder-user-guide-title";

const renderKeyGroup = (keys) => (
  keys.map((key, idx) => (
    <React.Fragment key={`${key}-${idx}`}>
      {idx > 0 && <span aria-hidden="true">+</span>}
      <KeyCap>{key}</KeyCap>
    </React.Fragment>
  ))
);

const UserGuideModal = ({ open, onClose, theme = "dark" }) => {
  const palette = theme === "light" ? lightModePalette : darkModePalette;
  const [howToUse, usingInMeshery, limitationsRoadmap, feedbackCommunity] =
    USER_GUIDE_CONTENT.sections;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={DIALOG_TITLE_ID}
      maxWidth="md"
      fullWidth
      scroll="paper"
      PaperProps={{
        sx: {
          backgroundColor: palette.surface.primary,
          color: palette.text.default,
          border: `1px solid ${palette.border.default}`,
          borderRadius: "0.5rem",
          margin: { xs: "12px", sm: "24px" },
          width: { xs: "calc(100% - 24px)", sm: "calc(100% - 48px)" },
          maxHeight: { xs: "calc(100dvh - 24px)", sm: "calc(100dvh - 48px)" },
          overflow: "hidden"
        }
      }}
    >
      <GuideHeader>
        <GuideHeaderTitleGroup>
          <HelpOutlinedIcon
            width={24}
            height={24}
            fill="#ffffff"
            aria-hidden="true"
            focusable="false"
            style={{ flexShrink: 0 }}
          />
          <div>
            <GuideTitle id={DIALOG_TITLE_ID}>
              {USER_GUIDE_CONTENT.title}
            </GuideTitle>
            <GuideSubtitle>{USER_GUIDE_CONTENT.subtitle}</GuideSubtitle>
          </div>
        </GuideHeaderTitleGroup>

        <IconButton
          onClick={onClose}
          aria-label="Close User Guide"
          size="small"
          sx={{
            color: "#ffffff",
            flexShrink: 0,
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.14)"
            },
            "&:focus-visible": {
              outline: "2px solid #ffffff",
              outlineOffset: "2px"
            }
          }}
        >
          <CloseIcon width={20} height={20} fill="#ffffff" aria-hidden="true" />
        </IconButton>
      </GuideHeader>

      <DialogContent
        dividers
        sx={{
          backgroundColor: palette.surface.primary,
          borderColor: palette.border.default,
          overscrollBehavior: "contain",
          padding: { xs: "1rem", sm: "1.5rem" }
        }}
      >
        <GuideSection>
          <SectionHeading>{howToUse.heading}</SectionHeading>
          <GuideParagraph>{howToUse.intro}</GuideParagraph>

          {howToUse.subsections.map((sub) => (
            <div key={sub.title}>
              <SubHeading>{sub.title}</SubHeading>

              {sub.note && <GuideParagraph>{sub.note}</GuideParagraph>}

              {sub.items && (
                <GuideList>
                  {sub.items.map((item) => (
                    <li key={item.label}>
                      <strong>{item.label}:</strong> {item.text}
                    </li>
                  ))}
                </GuideList>
              )}

              {sub.shortcuts && (
                <ShortcutTable>
                  {sub.shortcuts.map((shortcut, index) => (
                    <ShortcutRow key={index}>
                      <ShortcutKeys>
                        {renderKeyGroup(shortcut.keys)}
                        {shortcut.altKeys && (
                          <>
                            <span aria-hidden="true">/</span>
                            {renderKeyGroup(shortcut.altKeys)}
                          </>
                        )}
                      </ShortcutKeys>
                      <ShortcutDesc>{shortcut.description}</ShortcutDesc>
                    </ShortcutRow>
                  ))}
                </ShortcutTable>
              )}
            </div>
          ))}
        </GuideSection>

        <Divider sx={{ my: 2.5, borderColor: palette.border.default }} />

        <GuideSection>
          <SectionHeading>{usingInMeshery.heading}</SectionHeading>
          <GuideParagraph>{usingInMeshery.intro}</GuideParagraph>

          <GuideOrderedList>
            {usingInMeshery.steps.map((step) => (
              <li key={step.title}>
                <strong>{step.title}:</strong> {step.text}
                {step.code && <CodeBlock>{step.code}</CodeBlock>}
              </li>
            ))}
          </GuideOrderedList>

          <SubHeading>Meshery Documentation</SubHeading>
          <GuideList>
            {usingInMeshery.links.map((link) => (
              <li key={link.url}>
                <GuideLink
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </GuideLink>
              </li>
            ))}
          </GuideList>
        </GuideSection>

        <Divider sx={{ my: 2.5, borderColor: palette.border.default }} />

        <GuideSection>
          <SectionHeading>{limitationsRoadmap.heading}</SectionHeading>
          <GuideParagraph>{limitationsRoadmap.intro}</GuideParagraph>

          <GuideList>
            {limitationsRoadmap.limitations.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </GuideList>

          <CalloutBox>
            <strong>Roadmap:</strong> {limitationsRoadmap.roadmapPlaceholder}
          </CalloutBox>
        </GuideSection>

        <Divider sx={{ my: 2.5, borderColor: palette.border.default }} />

        <GuideSection>
          <SectionHeading>{feedbackCommunity.heading}</SectionHeading>
          <GuideParagraph>{feedbackCommunity.intro}</GuideParagraph>

          <GuideList>
            {feedbackCommunity.links.map((link) => (
              <li key={link.url}>
                <GuideLink
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </GuideLink>
                {link.description ? ` — ${link.description}` : ""}
              </li>
            ))}
          </GuideList>
        </GuideSection>
      </DialogContent>

      <DialogActions
        sx={{
          backgroundColor: palette.surface.primary,
          borderTop: `1px solid ${palette.border.default}`,
          padding: "0.75rem 1.5rem"
        }}
      >
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserGuideModal;
