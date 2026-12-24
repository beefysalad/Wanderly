import { Sparkles } from "lucide-react";
import { WHATS_NEW_ICON_MAP, type WhatsNewFeature } from "@/src/app/config/whats-new";
import { BottomSheet } from "../../Kit/BottomSheet";
import { Btn } from "../../Kit/Button";
import { VibePicture } from "../../Kit/art/VibePicture";

export type { WhatsNewFeature };

interface WhatsNewModalProps {
  open: boolean;
  onClose: () => void;
  features: WhatsNewFeature[];
}

/** The latest changes to Wanderly, shown once per version. */
const WhatsNewModal = ({ open, onClose, features }: WhatsNewModalProps) => (
  <BottomSheet open={open} onClose={onClose} label="What's new">
    <VibePicture scheme='pink' />
    <h2>What&apos;s new</h2>
    <div className='news'>
      {features.map((feature, index) => {
        const Icon = WHATS_NEW_ICON_MAP[feature.icon] || Sparkles;
        return (
          <div key={index} className='erow'>
            <span className='ci'>
              <Icon className='ic' />
            </span>
            <span className='et'>
              <strong>{feature.title}</strong>
              <small>{feature.description}</small>
            </span>
          </div>
        );
      })}
    </div>
    <Btn data-start onClick={onClose}>
      Nice
    </Btn>
  </BottomSheet>
);

export default WhatsNewModal;
