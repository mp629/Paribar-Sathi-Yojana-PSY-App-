import { ChangeDetectionStrategy, Component, inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { User } from '../../../models/user.model';

// Declare external libraries to be available at runtime
declare var html2canvas: any;
declare var jspdf: any;
declare var QRCode: any;

@Component({
  selector: 'app-psy-card',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './psy-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PsyCardComponent implements AfterViewInit {
  authService = inject(AuthService);
  financialService = inject(FinancialService);

  user = this.authService.currentUser;
  settings = this.financialService.settings;

  @ViewChild('psyCard', { static: false }) psyCardElement!: ElementRef;
  @ViewChild('qrCodeCanvas', { static: false }) qrCodeCanvas!: ElementRef;

  ngAfterViewInit() {
    this.generateQrCodeWithRetry();
  }

  private generateQrCodeWithRetry(retries = 60) {
    if (typeof (window as any).QRCode !== 'undefined' && typeof (window as any).QRCode.toCanvas === 'function') {
      this.generateQrCode();
    } else if (retries > 0) {
      setTimeout(() => this.generateQrCodeWithRetry(retries - 1), 200);
    } else {
      console.error('QRCode library failed to load after multiple retries.');
    }
  }

  private generateQrCode() {
    if (!this.qrCodeCanvas || !this.user()?.profile) return;
    
    const u = this.user()!;
    const verificationData = JSON.stringify({
      id: u.id,
      name: u.profile?.fullName,
      dob: u.profile?.dateOfBirth,
    });

    (window as any).QRCode.toCanvas(this.qrCodeCanvas.nativeElement, verificationData, { width: 80, margin: 1 }, (error: any) => {
      if (error) console.error('QR Code Generation Error:', error);
    });
  }

  downloadAsPng() {
    html2canvas(this.psyCardElement.nativeElement, { scale: 3, useCORS: true }).then((canvas: any) => {
      const link = document.createElement('a');
      link.download = `PSY_Card_${this.user()?.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }

  downloadAsPdf() {
    const { jsPDF } = jspdf;
    const card = this.psyCardElement.nativeElement;
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    
    html2canvas(card, { scale: 3, useCORS: true }).then((canvas: any) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [width, height],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`PSY_Card_${this.user()?.id}.pdf`);
    });
  }
}
