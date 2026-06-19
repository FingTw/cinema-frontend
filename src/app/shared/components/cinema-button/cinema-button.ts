import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-cinema-button',
  standalone: true,
  imports: [CommonModule, RouterModule, NzButtonModule, NzIconModule],
  templateUrl: './cinema-button.html',
  styleUrl: './cinema-button.scss'
})
export class CinemaButton {
  @Input() type: 'primary' | 'secondary' | 'outline' = 'primary';
  @Input() icon: string = ''; // Ant Design icon type
  @Input() label: string = '';
  @Input() link: any[] | string | null = null;
  @Input() block: boolean = false;
  
  @Output() onClick = new EventEmitter<Event>();

  constructor(private router: Router) {}

  get buttonClasses(): string {
    const baseClasses = 'flex items-center justify-center gap-2 px-8 h-[50px] rounded-xl font-bold transition-all duration-300 border-none cursor-pointer';
    const blockClass = this.block ? ' w-full ' : ' ';
    
    if (this.type === 'primary') {
      return baseClasses + blockClass + 'bg-[#ff003c] hover:bg-[#d60032] text-white shadow-[0_4px_15px_rgba(255,0,60,0.4)] hover:shadow-[0_6px_25px_rgba(255,0,60,0.6)] hover:-translate-y-0.5 active:scale-95';
    } 
    else if (this.type === 'secondary') {
      return baseClasses + blockClass + 'bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md text-white shadow-lg hover:-translate-y-0.5';
    }
    else {
      return baseClasses + blockClass + 'bg-transparent border-2 border-zinc-700 hover:border-cyan-400 text-white hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] hover:-translate-y-0.5';
    }
  }

  handleClick(event: Event) {
    if (this.link) {
      const commands = Array.isArray(this.link) ? this.link : [this.link];
      this.router.navigate(commands);
    }
    this.onClick.emit(event);
  }
}
