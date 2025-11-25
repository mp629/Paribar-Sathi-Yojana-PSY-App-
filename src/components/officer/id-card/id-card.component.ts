import { ChangeDetectionStrategy, Component, input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { User } from '../../../models/user.model';

// Declare external libraries to be available at runtime
declare var html2canvas: any;
declare var jspdf: any;
// QRCode is now checked on the window object directly, so the declaration is removed.

@Component({
  selector: 'app-id-card',
  standalone: true,
  templateUrl: './id-card.component.html',
  styleUrls: ['./id-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdCardComponent implements AfterViewInit {
  user = input.required<User>();
  rankName = input.required<string>();

  @ViewChild('idCard', { static: false }) idCardElement!: ElementRef;
  @ViewChild('qrCodeCanvas', { static: false }) qrCodeCanvas!: ElementRef;

  ngAfterViewInit() {
    // Start QR code generation after the view is initialized.
    this.generateQrCodeWithRetry();
  }

  private generateQrCodeWithRetry(retries = 30) {
    // Check if the external QRCode library is loaded and available on the window object.
    if (typeof (window as any).QRCode !== 'undefined') {
      this.generateQrCode();
    } else if (retries > 0) {
      // If not available, wait 200ms and try again.
      setTimeout(() => this.generateQrCodeWithRetry(retries - 1), 200);
    } else {
      console.error('QRCode library failed to load after multiple retries.');
    }
  }

  private generateQrCode() {
    if (!this.qrCodeCanvas || !this.user().profile) return;
    
    const profileData = this.user().profile!;
    const verificationData = JSON.stringify({
      id: this.user().id,
      name: profileData.fullName,
      rank: this.rankName(),
      email: profileData.email,
    });

    (window as any).QRCode.toCanvas(this.qrCodeCanvas.nativeElement, verificationData, { width: 100, margin: 1 }, (error: any) => {
      if (error) console.error('QR Code Generation Error:', error);
    });
  }

  downloadAsPng() {
    html2canvas(this.idCardElement.nativeElement, { scale: 3 }).then((canvas: any) => {
      const link = document.createElement('a');
      link.download = `PSY_ID_Card_${this.user().id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }

  downloadAsPdf() {
    const { jsPDF } = jspdf;
    const card = this.idCardElement.nativeElement;
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    
    html2canvas(card, { scale: 3 }).then((canvas: any) => {
      const imgData = canvas.toDataURL('image/png');
      // Using a standard business card aspect ratio for the PDF
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [width, height],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`PSY_ID_Card_${this.user().id}.pdf`);
    });
  }
}