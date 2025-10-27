import { Injectable } from '@nestjs/common';
import { from, Observable } from 'rxjs';
import { map, mergeAll, take } from 'rxjs/operators';
import axios from 'axios';

@Injectable()
export class AppService {
  private readonly githubURL = 'https://api.github.com/search/repositories?q=';
  private readonly gitlabURL = 'https://gitlab.com/api/v4/projects?search=';

  getRepositories(text: string): Observable<any> {
    const github$ = this.getGithub(text, 10);
    const gitlab$ = this.getGitlab(text, 10);

    return new Observable((observer) => {
      let completedGithub = false;
      let completedGitlab = false;
      let results = [];

      const checkCompletion = () => {
        if (completedGithub && completedGitlab) {
          observer.next(results);
          observer.complete();
        }
      };

      github$.subscribe({
        next: (item) => {
          results.push({
            name: item.name,
            full_name: item.full_name,
            description: item.description,
            url: item.html_url,
            stars: item.stargazers_count,
            private: item.private,
            platform: 'github'
          });
        },
        error: (err) => {
          console.error('GitHub error:', err);
          completedGithub = true;
          checkCompletion();
        },
        complete: () => {
          completedGithub = true;
          checkCompletion();
        }
      });

      gitlab$.subscribe({
        next: (item) => {
          results.push({
            name: item.name,
            full_name: item.name_with_namespace,
            description: item.description,
            url: item.web_url,
            stars: item.star_count,
            private: false,
            platform: 'gitlab'
          });
        },
        error: (err) => {
          console.error('GitLab error:', err);
          completedGitlab = true;
          checkCompletion();
        },
        complete: () => {
          completedGitlab = true;
          checkCompletion();
        }
      });
    });
  }

  private getGithub(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.githubURL}${text}`))
      .pipe(
        map((res: any) => res.data?.items || []),
        mergeAll(),
        take(count)
      );
  }

  private getGitlab(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.gitlabURL}${text}`))
      .pipe(
        map((res: any) => res.data || []),
        mergeAll(),
        take(count)
      );
  }
}